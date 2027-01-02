<script lang="ts">
    import { page } from "$app/state";
    import { resolve } from "$app/paths";
    import { Radio } from "@lucide/svelte";

    import { sensor } from "#lib/ble/sensor.svelte";

    /**
     * @typedef {Object} Props
     * @property {} [navItems]
     */

    /** @type {Props} */
    let { navItems } = $props();

    function isActive(route): boolean {
        return (
            page.route.id === route || Boolean(page.route.id?.startsWith(route))
        );
    }
</script>

<header
    class="sticky top-0 z-30 border-b border-base-300 bg-base-100/95 backdrop-blur p-2
    flex flex-row mx-auto w-full justify-between items-center gap-3"
>
    <div class="gap-2 flex-1 flex flex-row items-center @container/headercontainer">
        <span
            class="shrink-0 size-7 flex items-center justify-center rounded-sm border border-base-300 bg-base-200 text-primary"
        >
            <Radio class="size-4" strokeWidth={1.75} />
        </span>
        <span class="hidden @[7rem]/headercontainer:inline text-sm font-bold tracking-tight leading-4 flex-1">
            Airspy Community
        </span>
    </div>
    <nav class="flex items-center gap-1" aria-label="Primary navigation">
        {#each navItems as item (item.route)}
            {@const active = isActive(item.route)}
            {@const Icon = item.icon}
            <a
                href={resolve(item.route)}
                aria-current={active ? "page" : undefined}
                class="flex-1 btn btn-sm btn-soft border-none transition-all
                        {active ? 'btn-neutral' : ''}"
            >
                <Icon
                    class="h-3.5 w-3.5 shrink-0 {active
                        ? 'text-primary'
                        : 'text-base-content/60'}"
                    strokeWidth={1.75}
                />
                <span>{item.label}</span>
            </a>
        {/each}
    </nav>
</header>
