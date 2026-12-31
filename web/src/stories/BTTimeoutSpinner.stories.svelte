<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import BTTimeoutSpinner from "#lib/components/BTTimeoutSpinner.svelte";

    const { Story } = defineMeta({
        title: "AIRSPY/Components/BTTimeoutSpinner",
        component: BTTimeoutSpinner,
        // args: {
        //   onclick: fn(),
        // },
    });
</script>

<Story name="default" args={{ }} />
<Story name="value" args={{ value: 15000 }} />
<Story name="value step" args={{ value: 15000, step: 15 }} />
<Story name="out-of-range" args={{ value: -1 }} />
