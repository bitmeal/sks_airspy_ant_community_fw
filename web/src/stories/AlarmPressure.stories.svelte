<script module>
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { fn } from "storybook/test";
  import AlarmPressure from "./AlarmPressure.svelte";

  const { Story } = defineMeta({
    title: "AIRSPY/AlarmPressure",
    component: AlarmPressure,
    args: {
      onclick: fn(),
    },
  });
</script>

<Story name="Default" args={{}} let:args>
  <AlarmPressure {...args} />
</Story>

<Story name="Values" args={{ value: 2.1 }} let:args>
  <AlarmPressure {...args} />
</Story>

<Story name="Step" args={{ step: 1 }} let:args>
  <AlarmPressure {...args} />
</Story>

<Story name="Hint" args={{ hint: 2.3 }} let:args>
  <AlarmPressure {...args} />
</Story>

<Story name="Input Disabled" args={{ inputDisabled: true }} let:args>
  <AlarmPressure {...args} />
</Story>
