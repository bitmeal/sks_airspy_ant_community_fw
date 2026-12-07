export const sensorIdLimits = [1, 65535];


export const bleTimeoutLimits = [0, null];

/*
* https://en.wikipedia.org/wiki/Death_zone
* https://en.wikipedia.org/wiki/Atmospheric_pressure#Mean_sea-level_pressure
*/
export const pressureCompensationDefault_hpa = 1013;
export const pressureCompensationLimits_hpa = [356, 1085];


export const alarmRangeLimits = {
    metric: [0, 10],
    imperial: [0, 150]
}
export const alarmRangeTicks = {
    metric: 2,
    imperial: 30
}
export const alarmRangeStep = {
    metric: 0.1,
    imperial: 2
}


export const measurementUnitsDisplay = {
    metric: {
        pressure: {
            unit: 'bar',
            formatted: 'Bar',
            number_format_options: {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
            }
        },
        temperature: {
            unit: 'degC',
            formatted: '°C',
            number_format_options: {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }
        },
    },
    imperial: {
        pressure: {
            unit: 'psi',
            formatted: 'PSI',
            number_format_options: {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }
        },
        temperature: {
            unit: 'degF',
            formatted: '°F',
            number_format_options: {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }
        },
    },
}