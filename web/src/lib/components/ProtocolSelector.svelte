<script lang="ts">
    // eslint-disable-next-line no-unused-vars
    import type { TPMSProtocolVariant } from "#lib/types";
    import Selector from "#lib/components/Selector.svelte";

    /**
     * @typedef {Object} Props
     * @property {TPMSProtocolVariant} [value]
     */

    /** @type {Props} */
    let { value = $bindable<TPMSProtocolVariant>(), ...props } = $props();

    const options = [
        { label: "Flavor Q", value: "Q" },
        { label: "Flavor S", value: "S" },
    ];
    const label = "Protocol Flavor";
    const helperText = "Selects transmission stack variant for radio packets.";
</script>

<Selector bind:value {options} {label} {helperText} {...props} />
