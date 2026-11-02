<script>
  import { Segmented, SegmentedButton } from "konsta/svelte";

  /**
   * @typedef {Object} Props
   * @property {string} [value]
   * @property {boolean} [disabled]
   * @property {() => void} [onclick] The onclick event handler
   */

  /** @type {Props} */
  let { value = $bindable(), disabled = false, ...props } = $props();
</script>

<Segmented {...props} raised class="flex-1">
  <SegmentedButton
    {disabled}
    active={value === "old"}
    onClick={() => (value = "old")}
  >
    Classic
  </SegmentedButton>
  <SegmentedButton
    {disabled}
    active={value === "new"}
    onClick={() => (value = "new")}
  >
    New / TL
  </SegmentedButton>
</Segmented>
