<script lang="ts">
    import { Upload, RefreshCw, BluetoothOff } from "@lucide/svelte";
    import { sensor } from "#lib/ble/sensor.svelte";

    /**
     * @typedef {Object} Props
     * @property {boolean} [invalid]
     * @property {boolean} [dirty]
     * @property {string} [message]
     * @property {() => void | Promise<void>} [onsave]
     * @property {() => void | Promise<void>} [onpull]
     * /


// TODO: cleanup passed props and direct import of sensor
  
/** @type {Props} */
    let {
        invalid = false,
        dirty = false,
        message = "",
        onsave,
        onpull,
    } = $props();

    let disableSave = $derived(sensor.busy || invalid);
    let disablePull = $derived(sensor.busy);
</script>

<div
    class="sticky bottom-0 z-10 bg-base-100/95 backdrop-blur border-t border-base-300 px-4 py-3 flex flex-col gap-1.5"
>
    <div class="flex items-center gap-2">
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
            onclick={() => onsave?.()}
            disabled={disableSave}
            class="btn btn-neutral btn-sm flex-1 gap-2 font-semibold
            {dirty ? '' : 'btn-soft'}"
        >
            <!-- 
            {#if busy}
                <span class="loading loading-spinner loading-xs"></span>
            {:else}
                <Upload class="w-4 h-4" />
            {/if}
            -->
            <Upload class="w-4 h-4" />
            <span>Save to Sensor</span>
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

    <!--     
    <div class="flex items-center justify-between text-[11px] min-h-4 px-0.5">
        <span class="text-base-content/70">{message}</span>
    </div>
     -->
</div>
