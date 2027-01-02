<script lang="ts">
    import { RefreshCw, BluetoothOff } from "@lucide/svelte";
    import { sensor } from "#lib/ble/sensor.svelte";

    /**
     * @typedef {Object} Props
     * @property {() => void | Promise<void>} [onpull]
     * /

  /** @type {Props} */
    let {
        onpull,
    } = $props();

    let disablePull = $derived(sensor.busy);
</script>

<div
    class="sticky bottom-0 z-10 bg-base-100/95 backdrop-blur border-t border-base-300 px-4 py-3 flex flex-col gap-1.5"
>
    <div class="flex justify-between gap-2">
        <button
            onclick={() => sensor.disconnect()}
            disabled={sensor.busy}
            title="Disconnect from sensor"
            aria-label="Disconnect from sensor"
            class="btn btn-outline btn-error btn-square btn-sm"
        >
            <BluetoothOff class="w-4 h-4" />
        </button>

        <button
            onclick={() => onpull?.()}
            disabled={disablePull}
            title="Pull configuration from sensor"
            aria-label="Pull configuration from sensor"
            class="btn btn-soft btn-square btn-sm"
        >
            <RefreshCw class="w-4 h-4 {sensor.busy ? 'animate-spin' : ''}" />
        </button>
    </div>
</div>
