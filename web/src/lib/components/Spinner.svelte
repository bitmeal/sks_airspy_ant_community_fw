<script lang="ts">
  import * as math from "mathjs";

  /**
   * @typedef {Object} Props
   * @property {string} [value]
   * @property {number} [step]
   * @property {number} [min]
   * @property {number} [max]
   * @property {string} [label]
   * @property {string} [helperText]
   */

  /** @type {Props} */
  let {
    value = $bindable(),
    step = 1,
    min = null,
    max = null,
    label,
    helperText,
  } = $props();

  // value = math.max(min, math.min(value, max))
  let precision = $derived(math.bignumber(step).decimalPlaces());

  function increment() {
    if ((max !== null && value + step <= max) || max === null) {
      value = Number((value + step).toFixed(precision));
    }
  }

  function decrement() {
    if ((min !== null && value - step >= min) || min === null) {
      value = Number((value - step).toFixed(precision));
    }
  }
</script>

<div class="py-4 flex flex-col gap-1">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <span class="text-sm font-semibold whitespace-nowrap">{label}</span>
    <div class="join max-w-[140px]">
      <button
        type="button"
        onclick={decrement}
        class="join-item btn btn-sm bg-base-100">-</button
      >
      <input
        type="text"
        readonly
        value={value.toFixed(precision)}
        class="join-item input input-bordered input-sm w-full text-center font-mono bg-base-100"
      />
      <button
        type="button"
        onclick={increment}
        class="join-item btn btn-sm bg-base-100">+</button
      >
    </div>
  </div>
  {#if helperText}
    <p class="text-xs text-base-content/60">{helperText}</p>
  {/if}
</div>
