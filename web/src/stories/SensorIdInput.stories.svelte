<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import SensorIdInput from "#lib/components/SensorIdInput.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/SensorIdInput",
        component: SensorIdInput,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="ID-9999" args={{value: 9999}} />
<Story name="default empty" args={{ }} />
<Story name="invalid" args={{ value: "00foo" }} />
