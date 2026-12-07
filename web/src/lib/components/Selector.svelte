<script lang="ts">
  /**
   * @typedef {Object} Props
   * @property {string} [value]
   * @property {Array<{ label: string; value: string }>} [options]
   * @property {string} [label]
   * @property {string} [helperText]
   */

  /** @type {Props} */
  let { value = $bindable(), options, label, helperText } = $props();
</script>

<div class="py-4 flex flex-col gap-1.5">
  <label class="text-sm font-semibold">{label}</label>
  <div
    class="join flex-row w-full bg-base-100 p-1 rounded-lg border border-base-300"
  >
    {#each options as opt}
      <button
        type="button"
        onclick={() => (value = opt.value)}
        class="join-item flex-1 btn btn-xs sm:btn-sm border-none transition-all {value ===
        opt.value
          ? 'btn-warning font-bold shadow-sm'
          : ''}"
      >
        {opt.label}
      </button>
    {/each}
  </div>
  {#if helperText}
    <p class="text-xs text-base-content/60">{helperText}</p>
  {/if}
</div>
