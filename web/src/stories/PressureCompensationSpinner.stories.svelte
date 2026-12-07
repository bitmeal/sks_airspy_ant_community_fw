<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import PressureCompensationSpinner from "#lib/components/PressureCompensationSpinner.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/PressureCompensationSpinner",
        component: PressureCompensationSpinner,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="default" args={{ }} />
<Story name="value" args={{ value: 1020 }} />
<Story name="out-of-range-min" args={{ value: -1 }} />
<Story name="out-of-range-max" args={{ value: 9999 }} />
