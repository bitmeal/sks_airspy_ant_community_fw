<script lang="ts">
    import * as math from "mathjs";
    // eslint-disable-next-line no-unused-vars
    import type { VehicleRole, MeasurementUnits } from "#lib/types";
    import { measurementUnitsDisplay } from "#lib/constants";
    import { Bike, Thermometer, Battery } from "@lucide/svelte";

    /**
     * @typedef {Object} Props
     * @property {string} [sensorId]
     * @property {VehicleRole} [role]
     * @property {number} [pressure]
     * @property {number} [temperature]
     * @property {number} [battery]
     * @property {[number, number]} [pressure_range]   // selected units
     * @property {MeasurementUnits} [units]
     * @property {string | undefined} [locale]
     */

    /** @type {Props} */
    let {
        sensorId,
        role,
        pressure,
        temperature,
        battery,
        pressure_range,
        units = $bindable<MeasurementUnits>("metric"),
        locale,
    } = $props();

    let swap_units = () => {
        if (units === "metric") {
            units = "imperial";
        } else {
            units = "metric";
        }
    };

    let alarm = $derived(
        (() => {
            if (
                pressure &&
                pressure_range &&
                pressure_range[0] &&
                pressure_range[1] &&
                pressure_range[0] != pressure_range[1]
            ) {
                return !(
                    pressure_range[0] <= pressure &&
                    pressure <= pressure_range[1]
                );
            } else {
                return false;
            }
        })(),
    );

    let batteryFormatted = $derived(
        `${battery?.toFixed(0) || "−".repeat(2)} %`,
    );

    let temperatureFormatter = $derived(
        new Intl.NumberFormat(
            locale,
            measurementUnitsDisplay[units].temperature.number_format_options,
        ),
    );
    let temperatureFormatted = $derived(
        `${temperature ? temperatureFormatter.format(math.unit(temperature, "degC").to(measurementUnitsDisplay[units].temperature.unit).toNumber()) : "−".repeat(2)} ${measurementUnitsDisplay[units].temperature.formatted}`,
    );

    let pressureLocalized = $derived(
        pressure
            ? math
                  .unit(pressure, "hPa")
                  .to(measurementUnitsDisplay[units].pressure.unit)
                  .toNumber()
            : undefined,
    );
    let pressureFormatter = $derived(
        new Intl.NumberFormat(
            locale,
            measurementUnitsDisplay[units].pressure.number_format_options,
        ),
    );
    let pressureFormatted_no_unit = $derived(
        `${pressureLocalized ? pressureFormatter.format(pressureLocalized) : "−".repeat(2)}`,
    );
    // let pressureFormatted = $derived();
</script>

<div
    class="rounded-2xl p-5 sm:p-6 bg-slate-800 text-white shadow-md border-4 flex flex-col gap-4 transition-colors duration-300 {alarm
        ? 'border-amber-400'
        : 'border-emerald-400'}"
>
    <div class="flex items-center justify-between text-xs">
        <span
            class="font-mono bg-slate-700/80 px-2.5 py-1 rounded-md text-slate-300 font-semibold tracking-wide font-mono"
        >
            {sensorId || "−".repeat(5)}
        </span>
        <span
            class="badge badge-primary badge-sm font-semibold capitalize flex items-center gap-1"
        >
            {#if role === "front"}
                <span>Front</span>
            {:else if role === "rear"}
                <span>Rear</span>
            {:else}
                <Bike class="w-3.5 h-3.5" />
            {/if}
        </span>
    </div>

    <div class="flex items-center justify-between gap-2">
        <div
            class="@container/pressure flex-1 text-center shrink-0 whitespace-nowrap"
        >
            <span
                class="align-top text-8xl sm:text-9xl font-black tracking-tight"
                >{pressureFormatted_no_unit}</span
            >
            <span
                class="hidden {units === 'metric'
                    ? '@[14rem]/pressure:inline'
                    : '@[12rem]/pressure:inline'} ml-2 align-top text-s sm:text-xs font-black tracking-tight text-overflow: ellipsis"
                >{measurementUnitsDisplay[units].pressure.formatted}</span
            >
        </div>

        <div
            class="flex flex-col gap-3 border-l border-slate-700 pl-4 justify-center"
        >
            <div
                class="join bg-slate-700/80 p-0 rounded-lg border border-slate-600"
            >
                <button
                    type="button"
                    onclick={swap_units}
                    class="btn btn-xs join-item border-none px-2 text-[10px] {units ===
                    'metric'
                        ? 'bg-primary text-primary-content font-bold'
                        : 'text-slate-300'}"
                >
                    {measurementUnitsDisplay.metric.pressure.formatted}
                </button>
                <button
                    type="button"
                    onclick={swap_units}
                    class="btn btn-xs join-item border-none px-2 text-[10px] {units ===
                    'imperial'
                        ? 'bg-primary text-primary-content font-bold'
                        : 'text-slate-300'}"
                >
                    {measurementUnitsDisplay.imperial.pressure.formatted}
                </button>
            </div>

            <div
                class="flex items-center gap-2 text-xs text-slate-300 font-mono"
            >
                <Thermometer class="w-4 h-4 text-slate-400" />
                <span>{temperatureFormatted}</span>
            </div>

            <div
                class="flex items-center gap-2 text-xs text-slate-300 font-mono"
            >
                <Battery class="w-4 h-4 text-slate-400" />
                <span>{batteryFormatted}</span>
            </div>
        </div>
    </div>
</div>
