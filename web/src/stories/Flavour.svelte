<script>
  import {
    Segmented,
    SegmentedButton,
    Block,
    BlockTitle,
  } from "konsta/svelte";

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
      <SegmentedButton {disabled}
        active={value === "quark"}
        onClick={() => (value = "quark")}
      >
        QUARK
      </SegmentedButton>
      <SegmentedButton {disabled}
        active={value === "schwalbe"}
        onClick={() => (value = "schwalbe")}
      >
        Schwalbe
      </SegmentedButton>
    </Segmented>
