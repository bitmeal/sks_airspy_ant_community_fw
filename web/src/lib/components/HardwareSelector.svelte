<script lang="ts">
    import type { SensorHardwareVariant } from "#lib/types";
    import Selector from "#lib/components/Selector.svelte";

    /**
     * @typedef {Object} Props
     * @property {SensorHardwareVariant} [value]
     */

    /** @type {Props} */
    let { value = $bindable<SensorHardwareVariant>(), ...props } = $props();

    const options = [
        { label: "Classic", value: "classic" },
        { label: "New", value: "new" },
    ];
    const label = "Hardware Variant";
    const helperText =
        "Switch hardware revision profile between legacy and current silicon.";
</script>

<Selector bind:value {options} {label} {helperText} {...props} />
