<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";
    import { faker } from "@faker-js/faker";

    import ToolbarDFU from "#lib/components/ToolbarDFU.svelte";

    faker.seed(0xdeadbeef);

    const { Story } = defineMeta({
        title: "AIRSPY/Components/ToolbarDFU",
        component: ToolbarDFU,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story
    name="basic"
    args={{
        onpull: fn(),
    }}
/>

<Story
    name="busy"
    args={{
        message: "is busy",
        busy: true,
        onpull: fn(),
    }}
/>
