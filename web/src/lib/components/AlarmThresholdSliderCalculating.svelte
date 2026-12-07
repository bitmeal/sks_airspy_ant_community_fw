<script lang="ts">
    import type { MeasurementUnits } from "#lib/types";
    import {
        measurementUnitsDisplay,
        alarmRangeLimits,
        alarmRangeTicks,
        alarmRangeStep,
    } from "#lib/constants";
    import * as math from "mathjs";
    import AlarmThresholdSlider from "#lib/components/AlarmThresholdSlider.svelte";

    /**
     * @typedef {Object} Props
     * @property {[number, number]} [range]
     * @property {MeasurementUnits} [units]
     * @property {string | undefined} [locale]
     */

    /** @type {Props} */
    let { range = $bindable(), units = "metric", locale } = $props();

    let rangeGetter = () => {
        return range.map((r) =>
            math
                .unit(r, "hPa")
                .to(measurementUnitsDisplay[units].pressure.unit)
                .toNumber(),
        );
    };
    let rangeSetter = (update) => {
        let nextRange = update.map((r) =>
            math
                .unit(r, measurementUnitsDisplay[units].pressure.unit)
                .to("hPa")
                .toNumber(),
        );
        if (nextRange.join() !== range.join()) {
            range = nextRange;
        }
    };
</script>

<AlarmThresholdSlider
    bind:range={rangeGetter, rangeSetter}
    locale
    unit={measurementUnitsDisplay[units].pressure.formatted}
    min={alarmRangeLimits[units][0]}
    max={alarmRangeLimits[units][1]}
    step={alarmRangeStep[units]}
    ticks={alarmRangeTicks[units]}
/>
