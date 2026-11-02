<script module>
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { fn } from "storybook/test";
  import Role from "./Role.svelte"

  const { Story } = defineMeta({
    title: "AIRSPY/Role",
    component: Role,
    args: {
      onclick: fn(),
    },
  });
</script>

<Story name="Default" args={{}} let:args>
  <Role {...args} />
</Story>
<Story name="Front" args={{value: 'front'}} let:args>
  <Role {...args} />
</Story>
<Story name="Rear" args={{value: 'rear'}} let:args>
  <Role {...args} />
</Story>
<Story name="Disabled" args={{disabled: true}} let:args>
  <Role {...args} />
</Story>
