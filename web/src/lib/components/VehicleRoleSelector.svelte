<script lang="ts">
  // eslint-disable-next-line no-unused-vars
  import type { VehicleRole } from "#lib/types";
  import { Bike } from "@lucide/svelte";

  /**
   * @typedef {Object} Props
   * @property {VehicleRole} [value]
   */

  /** @type {Props} */
  let {
    value = $bindable()
  } = $props();

  const label = "Vehicle Role";
  const helperText = "Position where the tire pressure sensor is mounted.";
</script>

<div class="py-4 flex flex-col gap-1.5">
  <label class="text-sm font-semibold">{label}</label>
  <div
    class="join w-full flex bg-base-100 p-1 rounded-lg border border-base-300"
  >
    <button
      type="button"
      onclick={() => (value = "front")}
      class="join-item btn btn-xs sm:btn-sm flex-1 border-none transition-all
        {value === 'front'
        ? 'btn-primary font-bold shadow-sm'
        : 'border-none hover:bg-base-200'}
      "
    >
      Front
    </button>
    <button
      type="button"
      onclick={() => (value = "")}
      class="join-item btn btn-xs sm:btn-sm flex-none px-3 border-none transition-all
        {value !== 'front' && value !== 'rear'
        ? 'btn-primary font-bold shadow-sm'
        : 'border-none hover:bg-base-200'}
      "
      title="Unspecified / Bicycle"
    >
      <Bike
        class="w-4 h-4"
        // strokeWidth={2} size={24}
      />
    </button>
    <button
      type="button"
      onclick={() => (value = "rear")}
      class="join-item btn btn-xs sm:btn-sm flex-1 border-none transition-all
        {value === 'rear'
        ? 'btn-primary font-bold shadow-sm'
        : 'border-none hover:bg-base-200'}
      "
    >
      Rear
    </button>
  </div>
  {#if helperText}
    <p class="text-xs text-base-content/60">{helperText}</p>
  {/if}
</div>
