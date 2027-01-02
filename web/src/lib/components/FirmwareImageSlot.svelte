<script lang="ts">
    import {
        Trash,
        ShieldAlert,
        Upload,
        Layers,
        FlaskConical,
        Check,
        BookmarkCheck,
    } from "@lucide/svelte";
    // import { sensor } from "#lib/ble/sensor.svelte";

    /**
     * @typedef {Object} Props
     * @property {boolean | undefined} [secondary]
     * @property {string | undefined} [version]
     * @property {boolean | undefined} [active]
     * @property {boolean | undefined} [bootable]
     * @property {boolean | undefined} [confirmed]
     * @property {boolean | undefined} [pending]
     * @property {boolean | undefined} [permanent]
     */

    /** @type {Props} */
    let {
        secondary = false,
        version = "",
        // active,
        // bootable,
        confirmed = false,
        pending = false,
        permanent = false,
        disabled = false,
    } = $props();
    let primary = $derived(!secondary);
    let empty = $derived(!version || version == '');
    let slotName = $derived(primary ? "Primary" : "Secondary");

</script>

<div class="flex flex-col gap-1">
    <div
        class="card h-full grow max-w-md rounded-xl border border-base-300 transition-all
        {primary ? 'border-success border-2' : ''}"
        aria-label={slotName}
    >
        <div
            class="card-body flex flex-col pt-2 pb-4 px-4 divide-y divide-base-300/60"
        >
            <div class="flex justify-between items-center pb-1">
                <h2 class="card-title font-features-['smcp'] tracking-tight">
                    {slotName}
                </h2>

                <div>
                    {#if primary}
                        <div
                            class="badge badge-sm badge-neutral font-medium badge-ghost"
                        >
                            <span
                                class="size-0.75 animate-ping rounded-full bg-current"
                            ></span>
                            Active
                        </div>
                    {/if}

                    {#if confirmed}
                        <div
                            class="badge badge-sm badge-success gap-1 font-medium"
                        >
                            <Check class="size-3.5 -ml-1" strokeWidth={2.5} />
                            Confirmed
                        </div>
                    {/if}

                    {#if secondary && pending}
                        <div
                            class="badge badge-sm badge-warning gap-1 font-medium"
                        >
                            <FlaskConical
                                class="size-3 -ml-0.5"
                                strokeWidth={2.5}
                            />
                            Testing
                        </div>
                    {/if}

                    {#if secondary && permanent}
                        <div
                            class="badge badge-sm badge-primary gap-1 font-medium"
                        >
                            <BookmarkCheck
                                class="size-3 -ml-0.5"
                                strokeWidth={2.5}
                            />
                            Permanent
                        </div>
                    {/if}
                </div>
            </div>

            <div
                class="w-full rounded-lg border flex-1 flex items-center
            text-white shadow-md py-5 text-center
            {(empty && 'bg-neutral-400') ||
                    (secondary && 'bg-neutral-600') ||
                    (primary && 'bg-neutral-800')}"
            >
                <Layers class="p-0 m-0 size-12 flex-grow flex-1" strokeWidth={1} />
                <span class="flex-grow flex-2 p-0 m-0 text-5xl sm:text-6xl font-black">
                    {empty ? "---" : version}
                </span>
                <div class="p-0 m-0 size-12 flex-grow flex-1"></div>
            </div>

            <div class="card-actions w-full flex-1">
                {#if primary}
                    <button
                        class="btn btn-block btn-success"
                        title="Confirm running firmware"
                        aria-label="Confirm running firmware"
                        disabled={confirmed || disabled}
                    >
                        <Check class="size-3.5" strokeWidth={2.5} />
                        Confirm
                    </button>
                {/if}

                {#if secondary}
                    <button
                        class="btn btn-block btn-neutral"
                        title="Upload new firmware"
                        aria-label="Upload new firmware"
                        disabled={disabled}
                    >
                        <Upload class="size-3.5" strokeWidth={2.5} />
                        Upload
                    </button>

                    <button
                        class="btn btn-block btn-outline btn-error"
                        title="Erase firmware"
                        aria-label="Erase firmware"
                        disabled={empty || disabled}
                    >
                        <Trash class="size-3.5" strokeWidth={2.5} />
                        Erase
                    </button>

                    <button
                        class="btn btn-block btn-outline btn-warning"
                        title="Reboot and make firmware permanent"
                        aria-label="Reboot and make firmware permanent"
                        disabled={empty || disabled}
                    >
                        <ShieldAlert class="size-3.5" strokeWidth={2.5} />
                        Reboot & Make Permanent
                    </button>

                    <button
                        class="btn btn-block btn-success"
                        title="Reboot and test firmware"
                        aria-label="Reboot and test firmware"
                        disabled={empty || disabled}
                    >
                        <FlaskConical class="size-3.5" strokeWidth={2.5} />
                        Reboot & Test
                    </button>
                {/if}
            </div>
        </div>
    </div>
</div>
