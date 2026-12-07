<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import AlarmThresholdSlider from "#lib/components/AlarmThresholdSlider.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/AlarmThresholdSlider",
        component: AlarmThresholdSlider,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="BAR, DE" args={{ range: [2.2, 3.3], min: 0, max: 10, step: 0.1, ticks: 2.5, unit: 'bar', locale: 'de'}} />
<Story name="PSI, <default>" args={{ range: [20, 40], min: 0, max: 150, step: 2, ticks: 30, unit: 'PSI'}} />
