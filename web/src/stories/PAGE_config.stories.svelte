<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import ConfigPage from "#routes/config/+page.svelte";
    import { applyMockSensorState } from "#lib/ble/sensor.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Routes/config/page",
        component: ConfigPage,
        beforeEach: async () => {
            await applyMockSensorState("disconnected");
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
        await applyMockSensorState("connected-config");
    }}
>
    <ConfigPage />
</Story>

<Story name="disconnected" args={{}} />
