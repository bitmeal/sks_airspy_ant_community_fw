<script lang="ts">
  import { bleTimeoutLimits } from "#lib/constants";
  import Spinner from "#lib/components/Spinner.svelte";
  import * as math from "mathjs";

  /**
   * @typedef {Object} Props
   * @property {string} [value]
   */

  /** @type {Props} */
  let { value = $bindable(30000), ...props } = $props();

  const min = bleTimeoutLimits[0];
  $effect(() => {
    value = math.max(min, value);
  });

  const label = "Timeout Parameter (s)";
  const helperText = "Sleep timeout interval in seconds.";
</script>

<Spinner
  bind:value={
    () => {
      return value / 1000;
    },
    (_value) => {
      value = 1000 * _value;
    }
  }
  {min}
  {label}
  {helperText}
  {...props}
/>
