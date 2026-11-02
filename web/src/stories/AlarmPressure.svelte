<script>
  import { Stepper } from "konsta/svelte";
  import { min, max, unit, round } from "mathjs";
  

  /**
   * @typedef {Object} Props
   * @property {number } [value]
   * @property {number} [step]
   * @property {number} [minimum]
   * @property {number} [maximum]
   * @property {number} [hint]
   * @property {boolean} [imperial]
   * @property {boolean} [inputDisabled]
   * @property {() => void} [onclick] The onclick event handler
   */

  const MIN = 0;
  const MAX = 12;
  const STEP = 0.1;

  /** @type {Props} */
  let {
    value = $bindable(0),
    step = STEP,
    minimum = MIN,
    maximum = MAX,
    hint = 0,
    imperial = false,
    inputDisabled = false,
    ...props
  } = $props();

  let value_presentation = $derived(
    value === null || value == 0 ? "--" : unit(value, 'bar').format({notation: 'fixed', precision: 1})
  );

  let inc = () => {
    set_value_sanitized((value == 0 ? hint : value) + step);
  };

  let dec = () => {
    set_value_sanitized((value == 0 ? hint : value) - step);
  };

  let set_value_sanitized = (dirty) => {
    value = round(min(max(minimum, dirty), maximum), 2);
  }

  let input = (e) => {
    // set_value_sanitized(e.target.value)
    value_presentation = e.target.value
  }

  let apply_input = () => {
    let dirty = parseFloat(String(value_presentation).replace('bar', '').replace('psi', ''))
    set_value_sanitized(isNaN(dirty) ? 0 : dirty)
  }

</script>

  <Stepper
    value={value_presentation}
    {inputDisabled}
    {...props}
    raised
    input
    onPlus={inc}
    onMinus={dec}
    onInput={input}
    onBlur={apply_input}
    class="flex-1 [&>input]:flex-2 [&_[role=button]]:flex-1"
  />
