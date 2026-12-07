<script lang="ts">
	import "#routes/layout.css";
	import { page } from "$app/state";
	import favicon from "#lib/assets/favicon.svg";
	import { SlidersHorizontal, Cpu, PlugZap } from "@lucide/svelte";

	import LayoutHeader from "#lib/components/LayoutHeader.svelte";

	// $effect(() => console.log(page.route.id));

	const navItems = [
		{
			route: "/config",
			label: "Config",
			icon: SlidersHorizontal,
		},
		{
			route: "/dfu",
			label: "DFU",
			icon: Cpu,
		},
		{
			route: "/flash",
			label: "Flash",
			icon: PlugZap,
		},
	];

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={favicon} />
</svelte:head>

<div
	class="max-w-md mx-auto min-h-screen bg-base-100 border-x border-base-300 flex flex-col justify-between"
>
	<LayoutHeader {navItems} />

	<main class="flex-1 flex flex-col">
		{@render children()}
	</main>
</div>
