<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import ProtocolSelector from "#lib/components/ProtocolSelector.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/ProtocolSelector",
        component: ProtocolSelector,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="unspecified" args={{value: ''}} />
<Story name="Q"  args={{value: 'Q'}} />
<Story name="S" args={{value: 'S'}} />
