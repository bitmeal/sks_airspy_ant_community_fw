<script module>
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { fn } from "storybook/test";
  import AlarmRange from "./AlarmRange.svelte";

  const { Story } = defineMeta({
    title: "AIRSPY/Alarm",
    component: AlarmRange,
    args: {
      onclick: fn(),
    },
  });
</script>

<Story name="Default" args={{}} let:args>
  <AlarmRange {...args} />
</Story>

<Story name="Values" args={{ setpoint: 2.1, range: 0.5 }} let:args>
  <AlarmRange {...args} />
</Story>

<Story name="Input Disabled" args={{ inputDisabled: true }} let:args>
  <AlarmRange {...args} />
</Story>
