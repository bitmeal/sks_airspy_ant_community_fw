<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import VehicleRoleSelector from "#lib/components/VehicleRoleSelector.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/VehicleRoleSelector",
        component: VehicleRoleSelector,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="unspecified" args={{value: ''}} />
<Story name="front"  args={{value: 'front'}} />
<Story name="rear" args={{value: 'rear'}} />
