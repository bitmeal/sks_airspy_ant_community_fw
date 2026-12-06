/*
 * Copyright (c) 2025 Arne Wendt (@bitmeal)
 * SPDX-License-Identifier: MPL-2.0
 */

#ifndef INCLUDE_DECODER_H__
#define INCLUDE_DECODER_H__

#include <stdlib.h>
#include <stdint.h>

#define SENSOR_BUFFER_SIZE 6

/*
layout:
    [0, 17): pressure --> b[9:17].int * 16.75 - 248
    [17, 25) - 55 ^= temperature
    [25, 33) + 122 ^= voltage
    35: FLAG: under voltage
    [40,48): XOR checksum; ignore lowest bit after shifting whole buffer
*/

struct __attribute__((__packed__)) sensor_readings_t {
    int16_t pressure_hpa;
    int8_t temperature_c;
    int16_t voltage_mv;
    unsigned char flags;
    unsigned char checksum;
};

#define SENSOR_CLAMP_PRESS_LOW_HPA 75
#define SENSOR_COMP_CONST_PRESS_SLOPE 16.75
#define SENSOR_COMP_CONST_PRESS_SLOPE_NUM 67
#define SENSOR_COMP_CONST_PRESS_SLOPE_DEN 4
#define SENSOR_COMP_CONST_PRESS_OFFSET -248
#define SENSOR_COMP_CONST_TEMP -55
#define SENSOR_COMP_CONST_VOLT 122

#define SENSOR_RAW_PRESS_MAX 1023
#define SENSOR_TEMP_MIN_C -40
#define SENSOR_TEMP_MAX_C 85
#define SENSOR_VOLT_MIN_MV 1500
#define SENSOR_VOLT_MAX_MV 3600

#define SENSOR_FLAG_UNDERVOLTAGE 0x20

#define SENSOR_ERROR_CHK 1
#define SENSOR_ERROR_FRAME 2
#define SENSOR_ERROR_RANGE 3

int decode_sensor_buffer(uint8_t* buffer, struct sensor_readings_t* sensor_readings);
uint8_t battery_level_percent(const int16_t voltage_mv);

#endif // INCLUDE_DECODER_H__