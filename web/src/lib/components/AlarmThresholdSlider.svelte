<script lang="ts">
  import { Slider } from "bits-ui";
  import * as math from "mathjs";

  /**
   * @typedef {Object} Props
   * @property {[number, number]} [range]
   * @property {string} [unit]
   * @property {string | undefined} [locale]
   * @property {number} [minLimit]
   * @property {number} [maxLimit]
   * @property {number} [step]
   * @property {number} [ticks]
   */

  /** @type {Props} */
  let {
    range = $bindable(),
    unit = "",
    locale,
    min,
    max,
    step,
    ticks,
  } = $props();

  let precision = $derived(math.bignumber(step).decimalPlaces());
  let ticksPrecision = $derived(math.bignumber(step).decimalPlaces());
  let ticksFormatter = $derived(
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: ticksPrecision,
      maximumFractionDigits: ticksPrecision,
    }),
  );
  let valueFormatter = $derived(
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }),
  );
  let low_display = $derived(valueFormatter.format(range[0]));
  let high_display = $derived(valueFormatter.format(range[1]));

  let tickLabels = $derived(
    (() => {
      return [
        ...Array.from(Array(math.floor((max - min) / ticks))).map((_, i) => {
          return {
            index: math.round((i * ticks) / step, 0),
            tick: ticksFormatter.format(min + i * ticks),
          };
        }),
        {
          index: math.floor((max - min) / step),
          tick: `${ticksFormatter.format(max)} ${unit}`,
        },
      ];
    })(),
  );

  const label = "Alarm Thresholds";
  const helperText = "Defines the safe operating pressure band for warnings.";
</script>

<div class="py-4 flex flex-col gap-2">
  <div class="flex justify-between items-center">
    <span class="text-sm font-semibold">{label}</span>
    <span class="text-xs font-mono font-bold text-primary"
      >{`${low_display} – ${high_display} ${unit}`}</span
    >
  </div>

  <div
    class="bg-base-100 p-3.5 rounded-xl border border-base-300 flex flex-col gap-2 pb-8"
  >
    <Slider.Root
      type="multiple"
      bind:value={range}
      autoSort={true}
      {min}
      {max}
      {step}
      class="relative flex items-center select-none touch-none w-full h-6"
    >
      <span
        class="relative h-1.5 w-full grow overflow-hidden rounded-full bg-base-300"
      >
        <Slider.Range class="absolute h-full bg-primary" />
      </span>
      <Slider.Thumb
        index={0}
        class="block h-5 w-5 rounded-full bg-primary shadow-md border-2 border-base-100 focus:outline-none cursor-grab active:cursor-grabbing"
      />
      <Slider.Thumb
        index={1}
        class="block h-5 w-5 rounded-full bg-primary shadow-md border-2 border-base-100 focus:outline-none cursor-grab active:cursor-grabbing"
      />
      {#each tickLabels as { tick, index } (index)}
        <Slider.TickLabel
          {index}
          position="bottom"
          class="mt-2 text-[10px] text-nowrap font-mono px-0.5"
        >
          {tick}
        </Slider.TickLabel>
      {/each}
    </Slider.Root>
  </div>

  {#if helperText}
    <p class="text-xs text-base-content/60">{helperText}</p>
  {/if}
</div>
