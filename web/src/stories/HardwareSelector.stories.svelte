<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import HardwareSelector from "#lib/components/HardwareSelector.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/HardwareSelector",
        component: HardwareSelector,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="unspecified" args={{value: ''}} />
<Story name="Classic"  args={{value: 'classic'}} />
<Story name="New / TL" args={{value: 'new'}} />
