<script module>
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { fn } from "storybook/test";
  import Polarity from "./Polarity.svelte";

  const { Story } = defineMeta({
    title: "AIRSPY/Polarity",
    component: Polarity,
    args: {
      onclick: fn(),
    },
  });
</script>

<Story name="Default" args={{}} let:args>
  <Polarity {...args} />
</Story>
<Story name="Old" args={{ value: "old" }} let:args>
  <Polarity {...args} />
</Story>
<Story name="New/TL" args={{ value: "new" }} let:args>
  <Polarity {...args} />
</Story>
<Story name="Disabled" args={{ disabled: true }} let:args>
  <Polarity {...args} />
</Story>
