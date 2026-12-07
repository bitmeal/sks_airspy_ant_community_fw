<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { fn } from "storybook/test";

    import Selector from "#lib/components/Selector.svelte";

    const { Story } = defineMeta({
        title: "Lib/Components/Selector",
        component: Selector,
        args: {
            label: "Selector",
            helperText: "Selector help.",
            options: [
                { label: "Select A", value: "A" },
                { label: "Select B", value: "B" },
            ],
            //   onclick: fn(),
        },
    });
</script>

<Story
    name="one"
    args={{
        value: "",
        options: [{ label: "A", value: "A" }],
    }}
/>
<Story name="two: unspecified" args={{ value: "" }} />
<Story name="two: A" args={{ value: "A" }} />
<Story name="two: B" args={{ value: "B" }} />
<Story
    name="three"
    args={{
        value: "",
        options: [
            { label: "A", value: "A" },
            { label: "B", value: "B" },
            { label: "C", value: "C" },
        ],
    }}
/>
