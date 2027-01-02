<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import FirmwareImageSlot from "#lib/components/FirmwareImageSlot.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/FirmwareImageSlot",
        component: FirmwareImageSlot,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story
    name="primary"
    args={{
        version: "v1.2.3",
        // active: true,
        // bootable: true,
        confirmed: true,
    }}
/>

<Story
    name="primary, unconfirmed"
    args={{
        version: "v1.2.3",
        confirmed: false,
    }}
/>

<Story
    name="secondary"
    args={{
        secondary: true,
        version: "v1.4.5",
        pending: false,
        permanent: false,
    }}
/>

<Story
    name="secondary, empty"
    args={{
        secondary: true,
    }}
/>

<Story
    name="secondary, pending"
    args={{
        secondary: true,
        version: "v1.4.5",
        pending: true,
    }}
/>

<Story
    name="secondary, permanent"
    args={{
        secondary: true,
        version: "v1.4.5",
        permanent: true,
    }}
/>
