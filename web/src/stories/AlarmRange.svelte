<script>
  import { Stepper } from "konsta/svelte";
  import { Gauge } from "@lucide/svelte";
  import { min, max } from "mathjs";

  /**
   * @typedef {Object} Props
   * @property {number | null} [setpoint]
   * @property {number | null} [range]
   * @property {boolean} [inputDisabled]
   * @property {() => void} [onclick] The onclick event handler
   */

  /** @type {Props} */
  let {
    setpoint = $bindable(null),
    range = $bindable(null),
    inputDisabled = false,
    ...props
  } = $props();
  let setpoint_presentation = $derived(
    setpoint === null || setpoint == 0 ? "--" : setpoint,
  );
  let range_presentation = $derived(
    range === null || range == 0 ? "--" : "± " + range,
  );

  const SETPOINT_MIN = 0;
  const SETPOINT_MAX = 12;
  const RANGE_MIN = 0;

  let inc_setpoint = () => {
    setpoint = min((setpoint || 0) + 1, SETPOINT_MAX);
  };

  let dec_setpoint = () => {
    setpoint = max(SETPOINT_MIN, (setpoint || 0) - 1);
    range = min(range || 0, setpoint / 2);
  };

  let inc_range = () => {
    range = min((range || 0) + 1, (setpoint || 0) / 2);
  };

  let dec_range = () => {
    range = max(RANGE_MIN, (range || 0) - 1);
  };
</script>

<div class="flex flex-row items-center gap-3">
  <Stepper
    value={setpoint_presentation}
    {inputDisabled}
    {...props}
    raised
    input
    onPlus={inc_setpoint}
    onMinus={dec_setpoint}
    class="flex-1 [&>input]:flex-1 [&_[role=button]]:flex-1"
  />
  <span
    class="text-md-light-primary dark:text-md-dark-primary flex-initial basis-1"
  >
    <Gauge strokeWidth={2} size={32} />
  </span>
  <Stepper
    value={range_presentation}
    {inputDisabled}
    {...props}
    raised
    input
    onPlus={inc_range}
    onMinus={dec_range}
    class="flex-1 [&>input]:flex-1 [&_[role=button]]:flex-1"
  />
</div>
