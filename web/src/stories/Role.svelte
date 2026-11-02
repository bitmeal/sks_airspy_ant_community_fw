<script>
  import {
    Segmented,
    SegmentedButton,
    Block,
    BlockTitle,
  } from "konsta/svelte";
  import { Bike } from "@lucide/svelte";

  /**
   * @typedef {Object} Props
   * @property {string | null} [value]
   * @property {boolean} [disabled]
   * @property {() => void} [onclick] The onclick event handler
   */

  /** @type {Props} */
  let { value = $bindable(null), disabled = false, ...props } = $props();
</script>

<BlockTitle>Default Segmented</BlockTitle>
<Block strong>
    <Segmented {...props} raised class="flex-1">
      <SegmentedButton {disabled}
        class="flex-1"
        active={value === "front"}
        onClick={() => (value = "front")}
      >
        Front
      </SegmentedButton>
      <SegmentedButton {disabled}
        class="flex-initial basis-12"
        onClick={() => (value = null)}
      >
        <span><Bike strokeWidth={2} size={24} /></span>
      </SegmentedButton>
      <SegmentedButton {disabled}
        class="flex-1"
        active={value === "rear"}
        onClick={() => (value = "rear")}
      >
        Rear
      </SegmentedButton>
    </Segmented>
</Block>
