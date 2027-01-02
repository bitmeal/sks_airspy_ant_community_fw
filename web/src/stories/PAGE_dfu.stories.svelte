<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import DfuPage from "#routes/dfu/+page.svelte";
    import { seedMockSensorState } from "#lib/ble/sensor.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Routes/dfu/page",
        component: DfuPage,
        beforeEach: async () => {
            await seedMockSensorState("disconnected");
        },
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story
    name="connected, configured"
    args={{}}
    beforeEach={async () => {
        await seedMockSensorState("connected-config");
    }}
>
    <DfuPage />
</Story>

<Story name="disconnected" args={{}} />
