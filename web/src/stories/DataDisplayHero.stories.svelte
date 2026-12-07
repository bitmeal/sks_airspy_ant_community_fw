<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import DataDisplayHero from "#lib/components/DataDisplayHero.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/DataDisplayHero",
        component: DataDisplayHero,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="empty" args={{ }} />

<Story name="out-of-range" args={{
    pressure: 2.0,
    pressure_range: [2.2, 3.3],
}} />

<Story name="BAR, front, in-range, DE" args={{
    sensorId: "01234",
    role: "front",
    pressure: 2300, // hPa
    temperature: 22, // degC
    battery: 55,
    pressure_range: [2200, 3300], // hPa
    units: "metric",
    locale: "de",
}} />

<Story name="PSI, rear, in-range" args={{
    sensorId: "56789",
    role: "rear",
    pressure: 2300, // hPa
    temperature: 22, // degC
    battery: 11,
    pressure_range: [2200, 3300], // hPa
    units: "imperial",
}} />
