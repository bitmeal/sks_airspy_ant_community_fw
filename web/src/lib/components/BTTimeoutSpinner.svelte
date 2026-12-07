<script lang="ts">
  import { bleTimeoutLimits } from '#lib/constants';
  import Spinner from "#lib/components/Spinner.svelte";
  import * as math from "mathjs";

  /**
   * @typedef {Object} Props
   * @property {string} [value]
   */

  /** @type {Props} */
  let { value = $bindable(30), ...props } = $props();

  const min = bleTimeoutLimits[0];
  $effect(() => {
    value = math.max(min, value);
  });

  const label = "Timeout Parameter (s)";
  const helperText = "Sleep timeout interval in seconds.";
</script>

<Spinner bind:value {min} {label} {helperText} {...props} />
