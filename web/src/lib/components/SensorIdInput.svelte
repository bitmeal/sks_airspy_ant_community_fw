<script lang="ts">
  import { sensorIdLimits } from '#lib/constants';

  /**
   * @typedef {Object} Props
   * @property {Number} [value]
   * @property {string} [label]
   * @property {string} [helperText]
   * @property {string} [id]
   * @property {string} [placeholder]
   */

  const min = sensorIdLimits[0];
  const max = sensorIdLimits[1];
  const placeholder = `${min}-${max}`;
  const label = "Sensor ID";
  const helperText = "Unique hardware identifier assigned to this device.";

  /** @type {Props} */
  let {
    value = $bindable(),
  } = $props();
  const id = $props.id();

  let inputValue = $state(value);
  // svelte-ignore state_referenced_locally
  let inputText = $state(String(inputValue ?? ""));
  
  function validate(input) {
    const numerical = Number(input.trim());
    return /^\d+$/.test(input.trim()) && min <= numerical && numerical <= max;
  }
  let valid = $derived(validate(inputText.trim()));

  $effect(() => {
    // sync binding and local value holder
    if (inputValue !== value) {
      inputValue = value;
      // sync display
      if(toValue(inputText) !== value)
      {
        inputText = String(inputValue ?? "")
      }
    }
  });

  function toValue(input) {
    return Number(input.trim());
  }

  function updateInput(input) {
    if (validate(input))
    {
      value = toValue(input);
    }
    inputText = input;
  }
</script>

<div class="py-4 flex flex-col gap-1">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <label for={id} class="text-sm font-semibold whitespace-nowrap"
      >{label}</label
    >
<input {id}
      type="text"
      inputmode="numeric"
      autocomplete="off"
      bind:value={() => inputText, updateInput}
      {placeholder}
      class="
        input input-bordered input-sm font-mono text-sm text-right bg-base-100 max-w-[180px] w-full rounded-lg
        {!valid ? 'input-error' : ''}
      "
    />
  </div>
  {#if helperText}
    <p class="text-xs text-base-content/60">{helperText}</p>
  {/if}
</div>
