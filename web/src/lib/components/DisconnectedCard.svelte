<script lang="ts">
    import { Bluetooth, BluetoothSearching } from "@lucide/svelte";
    import { sensor } from "#lib/ble/sensor.svelte";

    const title = "No Sensor Connected";
    const description =
        "Wake your Bluetooth TPMS sensor and click Connect in the top navigation bar to read and configure settings.";
</script>

<div class="p-4 h-full grow flex flex-row justify-center items-center gap-1.5">
<div
    class="card h-full grow w-5/6 max-w-md rounded-2xl border border-base-300 bg-base-200/50 px-8 sm:px-10 text-center transition-all"
    aria-label={title}
>
    <div class="card-body items-center text-center">
        <div
            class="flex my-6 size-16 items-center justify-center rounded-full border border-base-300 bg-base-100 text-primary
            {sensor.busy ? 'animate-bounce' : ''}"
        >
            {#if sensor.busy}
                <BluetoothSearching class="size-10 text-primary" strokeWidth={1.75} />
            {:else}
                <Bluetooth class="size-10 text-primary" strokeWidth={1.75} />
            {/if}
        </div>
        <h2 class="card-title text-base font-semibold tracking-tight">
            No Sensor Connected
        </h2>

        <p class="mt-2 text-sm text-base-content/70 leading-relaxed">
            {description}
        </p>
        <div class="pt-6 card-action w-full">
            <button
                class="btn btn-block btn-primary"
                title="Connect to sensor"
                aria-label="Connect to sensor"
                onclick={async () => {
                    await sensor.connect();
                    // await sensor.readConfig();
                }}
                disabled={sensor.busy}
                >{sensor.busy ? 'Connecting' : 'Connect'}</button>
        </div>
    </div>
</div>
</div>