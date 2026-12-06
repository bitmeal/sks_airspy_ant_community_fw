#include <assert.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>

#include "sensor.h"
#include "ant_profiles/tpms/ant_tpms_utils.h"
#include "ant_profiles/tpms/pages/ant_tpms_page_1.h"
#include "ant_profiles/tpms/pages/ant_tpms_page_16.h"
#include "ant_profiles/common/pages/ant_common_page_82.h"

/* Helper: build a pre-shift 6-byte raw SPI frame from post-shift logical bytes */
static void make_raw_frame(uint8_t out[SENSOR_BUFFER_SIZE],
                           uint16_t raw_pressure,
                           uint8_t temp_byte,
                           uint8_t volt_byte,
                           uint8_t flags)
{
    uint8_t shifted[SENSOR_BUFFER_SIZE];
    shifted[0] = (uint8_t)(raw_pressure >> 8);
    shifted[1] = (uint8_t)(raw_pressure & 0xFFu);
    shifted[2] = temp_byte;
    shifted[3] = volt_byte;
    shifted[4] = flags;
    shifted[5] = (uint8_t)(0xFEu & (shifted[0] ^ shifted[1] ^ shifted[2] ^ shifted[3] ^ shifted[4]));

    /* Reverse the 1-bit left shift (MSB of byte 0 is 0 for valid 10-bit pressure) */
    for (int i = SENSOR_BUFFER_SIZE - 1; i >= 0; i--) {
        uint8_t carry = (i > 0) ? (uint8_t)((shifted[i - 1] & 0x01u) << 7) : 0u;
        out[i] = (uint8_t)((shifted[i] >> 1) | carry);
    }
}

static void test_sensor_decode_invalid_frames(void)
{
    struct sensor_readings_t r;
    uint8_t zeros[SENSOR_BUFFER_SIZE] = {0x00, 0x00, 0x00, 0x00, 0x00, 0x00};
    uint8_t ones[SENSOR_BUFFER_SIZE]  = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

    assert(decode_sensor_buffer(NULL, &r) == SENSOR_ERROR_FRAME);
    assert(decode_sensor_buffer(zeros, NULL) == SENSOR_ERROR_FRAME);
    assert(decode_sensor_buffer(zeros, &r) == SENSOR_ERROR_FRAME);
    assert(decode_sensor_buffer(ones, &r) == SENSOR_ERROR_FRAME);

    /* Corrupted checksum */
    uint8_t bad_chk[SENSOR_BUFFER_SIZE] = {0x00, 0x09, 0x27, 0xE9, 0x00, 0x45};
    assert(decode_sensor_buffer(bad_chk, &r) == SENSOR_ERROR_CHK);
}

static void test_sensor_decode_valid_and_rounding(void)
{
    struct sensor_readings_t r;

    /* Real hardware capture: post-shift 00 12 4f d2 00 8e -> pre-shift 00 09 27 e9 00 47 */
    uint8_t real_pcb[SENSOR_BUFFER_SIZE] = {0x00, 0x09, 0x27, 0xE9, 0x00, 0x47};
    assert(decode_sensor_buffer(real_pcb, &r) == EXIT_SUCCESS);
    assert(r.pressure_hpa == 54); /* (18 * 67 + 2) / 4 - 248 = 54 */
    assert(r.temperature_c == 24);
    assert(r.voltage_mv == 3320);
    assert(r.flags == 0x00);
    assert(r.checksum == 0x8E);

    /* High tire pressure (~5.5 bar) + undervoltage flag */
    uint8_t frame[SENSOR_BUFFER_SIZE];
    make_raw_frame(frame, 343u, (uint8_t)(20 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(280 - SENSOR_COMP_CONST_VOLT), SENSOR_FLAG_UNDERVOLTAGE);
    assert(decode_sensor_buffer(frame, &r) == EXIT_SUCCESS);
    assert(r.pressure_hpa == 5497); /* (343 * 67 + 2) / 4 - 248 = 5497 */
    assert(r.temperature_c == 20);
    assert(r.voltage_mv == 2800);
    assert((r.flags & SENSOR_FLAG_UNDERVOLTAGE) == SENSOR_FLAG_UNDERVOLTAGE);

    /* Low pressure yielding negative hPa before ambient compensation */
    make_raw_frame(frame, 10u, (uint8_t)(0 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(300 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == EXIT_SUCCESS);
    assert(r.pressure_hpa == -80); /* (10 * 67 + 2) / 4 - 248 = -80 */
    assert(r.temperature_c == 0);
    assert(r.voltage_mv == 3000);
}

static void test_sensor_decode_plausibility_bounds(void)
{
    struct sensor_readings_t r;
    uint8_t frame[SENSOR_BUFFER_SIZE];

    /* Temperature too low (-41 C) */
    make_raw_frame(frame, 20u, (uint8_t)(-41 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(300 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == SENSOR_ERROR_RANGE);

    /* Temperature too high (+86 C) */
    make_raw_frame(frame, 20u, (uint8_t)(86 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(300 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == SENSOR_ERROR_RANGE);

    /* Temperature byte 200 -> +145 C (would overflow int8_t without int16_t check) */
    make_raw_frame(frame, 20u, 200u, (uint8_t)(300 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == SENSOR_ERROR_RANGE);

    /* Voltage too low (1490 mV) */
    make_raw_frame(frame, 20u, (uint8_t)(20 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(149 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == SENSOR_ERROR_RANGE);

    /* Voltage too high (3610 mV) */
    make_raw_frame(frame, 20u, (uint8_t)(20 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(361 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == SENSOR_ERROR_RANGE);

    /* Raw pressure > 1023 */
    make_raw_frame(frame, 1024u, (uint8_t)(20 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(300 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == SENSOR_ERROR_RANGE);

    /* Boundary valid values: -40 C, +85 C, 1500 mV, 3600 mV, raw_pressure 1023 */
    make_raw_frame(frame, 1023u, (uint8_t)(-40 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(150 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == EXIT_SUCCESS);
    assert(r.temperature_c == -40);
    assert(r.voltage_mv == 1500);

    make_raw_frame(frame, 0u, (uint8_t)(85 - SENSOR_COMP_CONST_TEMP),
                   (uint8_t)(360 - SENSOR_COMP_CONST_VOLT), 0x00);
    assert(decode_sensor_buffer(frame, &r) == EXIT_SUCCESS);
    assert(r.temperature_c == 85);
    assert(r.voltage_mv == 3600);
}

static void test_battery_curve(void)
{
    assert(battery_level_percent(3320) == 100);
    assert(battery_level_percent(3000) == 100);
    assert(battery_level_percent(2950) == 71);
    assert(battery_level_percent(2900) == 42);
    assert(battery_level_percent(2740) == 18);
    assert(battery_level_percent(2440) == 6);
    assert(battery_level_percent(2100) == 0);
    assert(battery_level_percent(1800) == 0);
}

static void test_pressure_compensation_and_alarms(void)
{
    /* Default ambient (0xFFFF) */
    assert(ant_tpms_compute_compensated_pressure(5000, 0xFFFFu, 1013u, 75) == 5000u);
    /* Clamp <= 75 hPa -> 0 */
    assert(ant_tpms_compute_compensated_pressure(75, 0xFFFFu, 1013u, 75) == 0u);
    assert(ant_tpms_compute_compensated_pressure(76, 0xFFFFu, 1013u, 75) == 76u);
    /* High altitude (ambient 900 hPa -> +113 hPa offset) */
    assert(ant_tpms_compute_compensated_pressure(50, 900u, 1013u, 75) == 163u);
    /* High ambient pressure (ambient 1050 hPa -> -37 hPa offset) */
    assert(ant_tpms_compute_compensated_pressure(100, 1050u, 1013u, 75) == 0u);
    assert(ant_tpms_compute_compensated_pressure(5000, 1050u, 1013u, 75) == 4963u);
    /* No int16_t overflow when ambient is large (0xFFFE) */
    assert(ant_tpms_compute_compensated_pressure(5000, 0xFFFEu, 1013u, 75) == 0u);

    /* Alarms: both disabled */
    assert(ant_tpms_evaluate_alarms(3000u, 0xFFFFu, 0xFFFFu) == ANT_TPMS_ALARM_NONE);

    /* Only low alarm configured */
    assert(ant_tpms_evaluate_alarms(2999u, 3000u, 0xFFFFu) == ANT_TPMS_ALARM_HIGH_OK);
    assert(ant_tpms_evaluate_alarms(3000u, 3000u, 0xFFFFu) == ANT_TPMS_ALARM_NONE);

    /* Only high alarm configured */
    assert(ant_tpms_evaluate_alarms(6001u, 0xFFFFu, 6000u) == ANT_TPMS_ALARM_LOW_OK);
    assert(ant_tpms_evaluate_alarms(6000u, 0xFFFFu, 6000u) == ANT_TPMS_ALARM_NONE);

    /* Both configured */
    assert(ant_tpms_evaluate_alarms(2500u, 3000u, 6000u) == ANT_TPMS_ALARM_HIGH_OK);
    assert(ant_tpms_evaluate_alarms(4500u, 3000u, 6000u) == ANT_TPMS_ALARM_NONE);
    assert(ant_tpms_evaluate_alarms(6500u, 3000u, 6000u) == ANT_TPMS_ALARM_LOW_OK);
}

static void test_ant_page1_encode_decode(void)
{
    uint8_t buf[7];
    ant_tpms_page1_data_t in = {
        .role = ANT_TPMS_ROLE_FRONT,
        .alarms = ANT_TPMS_ALARM_HIGH_OK,
        .pressure = 5432u,
    };
    ant_tpms_page1_data_t out;

    ant_tpms_page_1_encode(buf, &in);
    assert(buf[0] == ANT_TPMS_ROLE_FRONT);
    assert(buf[1] == ANT_TPMS_ALARM_HIGH_OK);
    assert(buf[2] == 0xFF && buf[3] == 0xFF && buf[4] == 0xFF);
    assert(buf[5] == 0x38 && buf[6] == 0x15); /* 5432 LE */

    ant_tpms_page_1_decode(buf, &out);
    assert(out.role == in.role);
    assert(out.alarms == in.alarms);
    assert(out.pressure == in.pressure);
}

static void test_ant_page16_encode_decode(void)
{
    /* Wire format from doc/ANT_TPMS_profile.md: 10-11-FF-FF-FF-FF-FF-FF (Set Role Front) */
    const uint8_t wire_set_front[7] = {0x11, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
    ant_tpms_page16_data_t dec;

    ant_tpms_page_16_decode(wire_set_front, &dec);
    assert(dec.command == ANT_TPMS_CONFIG_SET_ROLE);
    assert(dec.role == ANT_TPMS_ROLE_FRONT);
    assert(dec.ambient_pressure == 0xFFFFu);
    assert(dec.alarm_low_pressure == 0xFFFFu);
    assert(dec.alarm_high_pressure == 0xFFFFu);

    /* Wire format: Set Role Rear (0x12) */
    const uint8_t wire_set_rear[7] = {0x12, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
    ant_tpms_page_16_decode(wire_set_rear, &dec);
    assert(dec.command == ANT_TPMS_CONFIG_SET_ROLE);
    assert(dec.role == ANT_TPMS_ROLE_REAR);

    /* Round-trip full config */
    uint8_t buf[7];
    ant_tpms_page16_data_t cfg = {
        .command = (uint8_t)(ANT_TPMS_CONFIG_SET_ROLE | ANT_TPMS_CONFIG_SET_AMBIENT |
                             ANT_TPMS_CONFIG_SET_ALARM_LOW | ANT_TPMS_CONFIG_SET_ALARM_HIGH),
        .role = ANT_TPMS_ROLE_REAR,
        .ambient_pressure = 1005u,
        .alarm_low_pressure = 3200u,
        .alarm_high_pressure = 6500u,
    };
    ant_tpms_page_16_encode(buf, &cfg);
    assert(buf[0] == 0xF2u); /* command 0xF in high nibble, role 0x2 in low nibble */

    ant_tpms_page_16_decode(buf, &dec);
    assert(dec.command == cfg.command);
    assert(dec.role == cfg.role);
    assert(dec.ambient_pressure == cfg.ambient_pressure);
    assert(dec.alarm_low_pressure == cfg.alarm_low_pressure);
    assert(dec.alarm_high_pressure == cfg.alarm_high_pressure);
}

static void test_ant_page82_encode_decode(void)
{
    uint8_t buf[7];
    ant_common_page82_data_t in = {
        .battery_count = 0xFu,
        .battery_id = 0xFu,
        .operating_time = 12346u, /* even number -> exact 2s resolution */
        .battery_voltage_mv = 3320u,
        .battery_status = ANT_COMMON_page82_BATTERY_STATE_NEW,
    };
    ant_common_page82_data_t out;

    ant_common_page_82_encode(buf, &in);
    assert(buf[0] == 0xFFu);
    assert(buf[1] == 0xFFu);

    ant_common_page_82_decode(buf, &out);
    assert(out.battery_count == 0xFu);
    assert(out.battery_id == 0xFu);
    assert(out.operating_time == 12346u);
    assert(out.battery_status == ANT_COMMON_page82_BATTERY_STATE_NEW);
    /* 1/256 V quantization (~4 mV tolerance) */
    assert(out.battery_voltage_mv >= 3315u && out.battery_voltage_mv <= 3325u);

    /* Invalid state encodes 0xFF fractional and 0xF coarse */
    ant_common_page82_data_t inv = DEFAULT_ANT_COMMON_page82();
    ant_common_page_82_encode(buf, &inv);
    assert(buf[5] == 0xFFu);
    assert((buf[6] & 0x0Fu) == 0x0Fu);

    /* Defensive bounds check on status string lookup */
    assert(strcmp(get_ant_common_page_82_battery_status_string(ANT_COMMON_page82_BATTERY_STATE_LOW), "LOW") == 0);
    assert(get_ant_common_page_82_battery_status_string((ANT_COMMON_page82_BATTERY_STATE)99) != NULL);
}

int main(void)
{
    test_sensor_decode_invalid_frames();
    test_sensor_decode_valid_and_rounding();
    test_sensor_decode_plausibility_bounds();
    test_battery_curve();
    test_pressure_compensation_and_alarms();
    test_ant_page1_encode_decode();
    test_ant_page16_encode_decode();
    test_ant_page82_encode_decode();

    printf("ALL LOT 1 UNIT TESTS PASSED!\n");
    return 0;
}
