<script module>
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { fn } from "storybook/test";
  import Flavour from "./Flavour.svelte"

  const { Story } = defineMeta({
    title: "AIRSPY/Flavour",
    component: Flavour,
    args: {
      onclick: fn(),
    },
  });
</script>

<Story name="Default" args={{}} let:args>
  <Flavour {...args} />
</Story>
<Story name="QUARK/SRAM" args={{value: 'quark'}} let:args>
  <Flavour {...args} />
</Story>
<Story name="Schwalbe" args={{value: 'schwalbe'}} let:args>
  <Flavour {...args} />
</Story>
<Story name="Disabled" args={{disabled: true}} let:args>
  <Flavour {...args} />
</Story>
