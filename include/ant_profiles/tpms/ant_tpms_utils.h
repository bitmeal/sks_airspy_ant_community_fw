/*
 * Copyright (c) 2025 Arne Wendt (@bitmeal)
 * 
 * Copyright (c) 2023 by Garmin Ltd. or its subsidiaries.
 * All rights reserved.
 *
 * Use of this Software is limited and subject to the License Agreement for ANT SoftDevice
 * and Associated Software. The Agreement accompanies the Software in the root directory of
 * the repository.
 *
 * Copyright (c) 2015 - 2021 Nordic Semiconductor ASA
 *
 * SPDX-License-Identifier: LicenseRef-Nordic-5-Clause
 */
#ifndef ANT_TPMS_UTILS_H__
#define ANT_TPMS_UTILS_H__

#include <stdint.h>
#include <stdbool.h>
#include <ant_profiles/tpms/ant_tpms_common_types.h>

#ifdef __cplusplus
extern "C" {
#endif

/** @file
 *
 * @defgroup ant_sdk_profiles_tpms_utils Tire Pressure profile utilities
 * @{
 * @ingroup ant_tpms
 * @brief This module implements utilities for the Tire Pressure profile.
 *
 */

/** @brief Macro for performing rounded integer division (as opposed to truncating the result).
 *
 * @param[in]   A   Numerator.
 * @param[in]   B   Denominator.
 *
 * @return      Rounded (integer) result of dividing A by B.
 */
#define ROUNDED_DIV(A, B) (((A) + ((B) / 2)) / (B))

/** @brief Function for encoding a uint16 value.
 *
 * @param[in]   value            Value to be encoded.
 * @param[out]  p_encoded_data   Buffer where the encoded data is to be written.
 *
 * @return      Number of bytes written.
 */
static inline uint8_t uint16_encode(uint16_t value, uint8_t * p_encoded_data)
{
    p_encoded_data[0] = (uint8_t) ((value & 0x00FF) >> 0);
    p_encoded_data[1] = (uint8_t) ((value & 0xFF00) >> 8);
    return sizeof(uint16_t);
}

/** @brief Function for decoding a uint16 value.
 *
 * @param[in]   p_encoded_data   Buffer where the encoded data is stored.
 *
 * @return      Decoded value.
 */
static inline uint16_t uint16_decode(const uint8_t * p_encoded_data)
{
        return ( (((uint16_t)((uint8_t *)p_encoded_data)[0])) |
                 (((uint16_t)((uint8_t *)p_encoded_data)[1]) << 8 ));
}

/** @brief Function for encoding a uint24 value.
 *
 * @param[in]   value            Value to be encoded.
 * @param[out]  p_encoded_data   Buffer where the encoded data is to be written.
 *
 * @return      Number of bytes written.
 */
static inline uint8_t uint24_encode(uint32_t value, uint8_t * p_encoded_data)
{
    p_encoded_data[0] = (uint8_t) ((value & 0x000000FF) >> 0);
    p_encoded_data[1] = (uint8_t) ((value & 0x0000FF00) >> 8);
    p_encoded_data[2] = (uint8_t) ((value & 0x00FF0000) >> 16);
    return 3;
}

/** @brief Function for decoding a uint24 value.
 *
 * @param[in]   p_encoded_data   Buffer where the encoded data is stored.
 *
 * @return      Decoded value.
 */
static inline uint32_t uint24_decode(const uint8_t * p_encoded_data)
{
        return ( (((uint32_t)((uint8_t *)p_encoded_data)[0])) |
                 (((uint32_t)((uint8_t *)p_encoded_data)[1]) << 8 ) |
                 (((uint32_t)((uint8_t *)p_encoded_data)[2]) << 16 ));
}

/** @brief Function for encoding a uint32 value.
 *
 * @param[in]   value            Value to be encoded.
 * @param[out]  p_encoded_data   Buffer where the encoded data is to be written.
 *
 * @return      Number of bytes written.
 */
static inline uint8_t uint32_encode(uint32_t value, uint8_t * p_encoded_data)
{
    p_encoded_data[0] = (uint8_t) ((value & 0x000000FF) >> 0);
    p_encoded_data[1] = (uint8_t) ((value & 0x0000FF00) >> 8);
    p_encoded_data[2] = (uint8_t) ((value & 0x00FF0000) >> 16);
    p_encoded_data[3] = (uint8_t) ((value & 0xFF000000) >> 24);
    return sizeof(uint32_t);
}

/** @brief Function for decoding a uint32 value.
 *
 * @param[in]   p_encoded_data   Buffer where the encoded data is stored.
 *
 * @return      Decoded value.
 */
static inline uint32_t uint32_decode(const uint8_t * p_encoded_data)
{
    return ( (((uint32_t)((uint8_t *)p_encoded_data)[0]) << 0)  |
             (((uint32_t)((uint8_t *)p_encoded_data)[1]) << 8)  |
             (((uint32_t)((uint8_t *)p_encoded_data)[2]) << 16) |
             (((uint32_t)((uint8_t *)p_encoded_data)[3]) << 24 ));
}


static inline uint16_t ant_tpms_compute_compensated_pressure(
    int16_t sensor_pressure_hpa,
    uint16_t ambient_pressure_hpa,
    uint16_t default_ambient_hpa,
    int32_t clamp_low_hpa)
{
    int32_t ambient = (ambient_pressure_hpa == 0xFFFFu)
                          ? (int32_t)default_ambient_hpa
                          : (int32_t)ambient_pressure_hpa;
    int32_t compensated = (int32_t)default_ambient_hpa - ambient + (int32_t)sensor_pressure_hpa;

    if (compensated <= clamp_low_hpa)
    {
        return 0u;
    }
    if (compensated > (int32_t)UINT16_MAX)
    {
        return UINT16_MAX;
    }
    return (uint16_t)compensated;
}

static inline ant_tpms_alarm_t ant_tpms_evaluate_alarms(
    uint16_t pressure_hpa,
    uint16_t alarm_low_hpa,
    uint16_t alarm_high_hpa)
{
    uint8_t alarms = (uint8_t)ANT_TPMS_ALARM_ALL;

    if (alarm_low_hpa == 0xFFFFu || pressure_hpa >= alarm_low_hpa)
    {
        alarms |= (uint8_t)ANT_TPMS_ALARM_LOW_OK;
    }

    if (alarm_high_hpa == 0xFFFFu || pressure_hpa <= alarm_high_hpa)
    {
        alarms |= (uint8_t)ANT_TPMS_ALARM_HIGH_OK;
    }

    return (ant_tpms_alarm_t)alarms;
}

/** @} */

#ifdef __cplusplus
}
#endif

#endif // ANT_TPMS_UTILS_H__
