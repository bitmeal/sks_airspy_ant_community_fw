<script lang="ts">
    import { measurementUnitsDisplay } from "#lib/constants";

    import { AlertTriangle, Bluetooth } from "@lucide/svelte";
    import { sensor } from "#lib/ble/sensor.svelte";

    import DisconnectedCard from "#lib/components/DisconnectedCard.svelte";
    import DataDisplayHero from "#lib/components/DataDisplayHero.svelte";
    import SensorIdInput from "#lib/components/SensorIdInput.svelte";
    import VehicleRoleSelector from "#lib/components/VehicleRoleSelector.svelte";
    import AlarmThresholdSliderCalculating from "#lib/components/AlarmThresholdSliderCalculating.svelte";
    import ProtocolSelector from "#lib/components/ProtocolSelector.svelte";
    import HardwareSelector from "#lib/components/HardwareSelector.svelte";
    import BTTimeoutSpinner from "#lib/components/BTTimeoutSpinner.svelte";
    import PressureCompensationSpinner from "#lib/components/PressureCompensationSpinner.svelte";
    import ToolbarConfig from "#lib/components/ToolbarConfig.svelte";

    // TODO: move to sensor.ts and conversion implementation
    // TODO: define limits in sensor.ts, import in components
    let invalid = $derived(
        sensor.config?.sensorId === undefined ||
            Number.isNaN(sensor.config?.sensorId) ||
            sensor.config?.sensorId < 1 ||
            sensor.config?.sensorId > 65535 ||
            sensor.config?.timeout < 0 ||
            sensor.config?.compensation < 356 ||
            sensor.config?.compensation > 1085,
    );
    let locale = $state("de");
    let units = $state("metric");
</script>

{#if !sensor.connected}
    <DisconnectedCard />
{:else}
    <div class="p-4 flex flex-col gap-5">
        {#if sensor.telemetry !== undefined && sensor.telemetry !== null}
            <DataDisplayHero
                sensorId={sensor.config?.sensorId}
                role={sensor.config?.role}
                pressure={sensor.telemetry?.pressure_hpa}
                bind:units
                {locale}
                temperature={sensor.telemetry?.temperature_c}
                battery={sensor.telemetry?.battery}
                pressure_range={sensor.config?.alarmRange}
            />
        {/if}
        {#if sensor.config !== undefined && sensor.config !== null}
            <section
                class="bg-base-200/60 border border-base-300 rounded-2xl px-4 flex flex-col divide-y divide-base-300/60"
            >
                <SensorIdInput bind:value={sensor.config.sensorId} />

                <VehicleRoleSelector bind:value={sensor.config.role} />

                <!-- TODO: convert values; set limits -->
                <AlarmThresholdSliderCalculating
                    bind:range={sensor.config.alarmRange}
                    {units}
                    {locale}
                />
            </section>

            <section
                class="bg-warning/10 border border-warning/40 rounded-2xl px-4 flex flex-col divide-y divide-warning/30"
            >
                <div class="py-4 flex items-center justify-between">
                    <h2
                        class="text-xs font-bold uppercase tracking-wider text-warning-content flex items-center gap-1.5"
                    >
                        <AlertTriangle class="w-4 h-4" />
                        <span>Danger Zone</span>
                    </h2>
                    <span class="badge badge-warning badge-sm font-medium"
                        >Advanced</span
                    >
                </div>

                <ProtocolSelector bind:value={sensor.config.protocol} />

                <HardwareSelector bind:value={sensor.config.hardware} />

                <BTTimeoutSpinner bind:value={sensor.config.timeout} />

                <PressureCompensationSpinner
                    bind:value={sensor.config.compensation}
                />
            </section>
        {/if}
    </div>

    <ToolbarConfig
        busy={sensor.busy}
        {invalid}
        dirty={sensor.dirty}
        // statusText={sensor.statusText}
        onsave={() => sensor.writeConfig()}
        onpull={() => sensor.readConfig()}
    />
{/if}
