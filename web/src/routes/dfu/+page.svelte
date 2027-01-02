<script lang="ts">
    import { sensor } from "#lib/ble/sensor.svelte";

    import DisconnectedCard from "#lib/components/DisconnectedCard.svelte";
    import FirmwareImageSlot from "#lib/components/FirmwareImageSlot.svelte";
    import ToolbarDFU from "#lib/components/ToolbarDFU.svelte";
</script>

{#if !sensor.connected}
    <DisconnectedCard />
{:else}
    <div class="p-4 flex flex-col flex-1 min-h-full gap-5">
        {#if sensor.images !== undefined && sensor.images !== null}
            <FirmwareImageSlot disabled={sensor.busy} version={sensor.images[0]?.version} confirmed={sensor.images[0]?.confirmed} />
            <FirmwareImageSlot disabled={sensor.busy} secondary={true} version={sensor.images?.[1]?.version} confirmed={sensor.images?.[1]?.confirmed} pending={sensor.images?.[1]?.pending} permanent={sensor.images?.[1]?.permanent} />
        {/if}
    </div>

<div class="sticky bottom-0 z-10">
    <ToolbarDFU
        onpull={async () => {
            await sensor.readConfig();
            await sensor.readImageState();
        }}
    />
    </div>
{/if}
