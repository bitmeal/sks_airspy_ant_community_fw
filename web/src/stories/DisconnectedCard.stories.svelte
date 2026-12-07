<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import DisconnectedCard from "#lib/components/DisconnectedCard.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/DisconnectedCard",
        component: DisconnectedCard,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="static" />
