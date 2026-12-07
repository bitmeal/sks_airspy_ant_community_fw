<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";
    import { faker } from "@faker-js/faker";

    import ToolbarConfig from "#lib/components/ToolbarConfig.svelte";

    faker.seed(0xdeadbeef);

    const { Story } = defineMeta({
        title: "AIRSPY/Components/ToolbarConfig",
        component: ToolbarConfig,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story
    name="basic"
    args={{
        onsave: fn(),
        onpull: fn(),
    }}
/>

<Story
    name="busy"
    args={{
        message: "is busy",
        busy: true,
        onsave: fn(),
        onpull: fn(),
    }}
/>

<Story
    name="invalid"
    args={{
        message: "is invalid",
        invalid: true,
        onsave: fn(),
        onpull: fn(),
    }}
/>

<Story
    name="dirty"
    args={{
        message: "is dirty",
        dirty: true,
        onsave: fn(),
        onpull: fn(),
    }}
/>

<Story
    name="busy, dirty"
    args={{
        message: "is busy and dirty",
        dirty: true,
        busy: true,
        onsave: fn(),
        onpull: fn(),
    }}
/>

<Story
    name="long message"
    args={{
        message: faker.lorem.sentence(15),
        dirty: true,
        onsave: fn(),
        onpull: fn(),
    }}
/>
