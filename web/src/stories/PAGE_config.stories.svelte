<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import ConfigPage from "#routes/config/+page.svelte";
    import { seedMockSensorState } from "#lib/ble/sensor.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Routes/config/page",
        component: ConfigPage,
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
    <ConfigPage />
</Story>

<Story name="disconnected" args={{}} />
