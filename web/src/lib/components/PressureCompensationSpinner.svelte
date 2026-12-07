<script lang="ts">
    import { pressureCompensationDefault_hpa, pressureCompensationLimits_hpa } from '#lib/constants';
    import Spinner from "#lib/components/Spinner.svelte";
    import * as math from "mathjs";

    /**
     * @typedef {Object} Props
     * @property {string} [value]
     * @property {number} [step]
     * @property {number} [min]
     * @property {number} [max]
     * @property {number} [precision]
     */

    /** @type {Props} */
    let { value = $bindable(pressureCompensationDefault_hpa), ...props } = $props();

    const min = pressureCompensationLimits_hpa[0];
    const max = pressureCompensationLimits_hpa[1];

    $effect(() => {
        value = math.max(min, math.min(value, max));
    });

    const label = "Pressure Compensation";
    const helperText =
        "Fine-adjustment offset applied directly to raw gauge calibration readings.";
</script>

<Spinner bind:value {min} {max} {label} {helperText} {...props} />
