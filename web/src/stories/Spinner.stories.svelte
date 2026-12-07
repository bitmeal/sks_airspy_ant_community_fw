<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import Spinner from "#lib/components/Spinner.svelte";

    const { Story } = defineMeta({
        title: "Lib/Components/Spinner",
        component: Spinner,
        args: {
            label: 'Spinner',
            helperText: 'Spinner help.',
        //   onclick: fn(),
        },
    });
</script>

<Story name="min: 0; max: 0"        args={{value: 0,  min: 0,       max: 0      }} />
<Story name="min: 0; max: 10"       args={{value: 10, min: 0,       max: 10     }} />
<Story name="min: 0; max: null"     args={{value: 10, min: 0                    }} />
<Story name="min: null; max: null"  args={{value: 0                             }} />
<Story name="min: null; max: 0"     args={{value: 0,                max: 0      }} />
<Story name="min: null; max: null; step: 0.1"  args={{value: 0, step: 0.1}} />
<Story name="min: 0; max: 0; val: 10"        args={{value: 10,  min: 0,       max: 0      }} />
