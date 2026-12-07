import { SensorConfigData, SensorTelemetry, SensorTransport, SensorSession } from '#lib/types';
import { WebBluetoothTransport } from '#lib/ble/webBluetoothTransport';

export class Sensor implements SensorSession {
    connected = $state(false);
    busy = $state(false);

    telemetry = $state<SensorTelemetry>({});
    config = $state<SensorConfigData | undefined>(undefined);
    lastSynced = $state<SensorConfigData | undefined>(undefined);

    dirty = $derived(JSON.stringify(this.config) !== JSON.stringify(this.lastSynced));

    private transport: SensorTransport | undefined = undefined;
    private unsubscribeTelemetry: (() => void) | null = null;

    constructor(transport: SensorTransport) {
        this.transport = transport;
    }

    // called from transport
    onDisconnect() {
        this.telemetry = {};
        this.config = undefined;
        this.lastSynced = undefined;
    }

    async connect(): Promise<void> {
        if (!this.transport || this.busy) return;
        this.busy = true;

        try {
            await this.transport.connect(() => { this.onDisconnect(); });
            this.connected = true;

            this.unsubscribeTelemetry?.();
            this.unsubscribeTelemetry = this.transport.subscribeTelemetry((reading) => {
                this.telemetry = { ...this.telemetry, ...structuredClone(reading) };
            });
        } catch (err) {
            this.connected = false;
        } finally {
            this.busy = false;
        }
    }

    async disconnect(): Promise<void> {
        this.unsubscribeTelemetry?.();
        this.unsubscribeTelemetry = null;
        await this.transport?.disconnect();
        this.connected = false;
    }

    async readConfig(): Promise<void> {
        if (!this.transport || this.busy) return;
        this.busy = true;

        try {
            const remote = await this.transport.readConfig();
            this.config = structuredClone(remote);
            this.lastSynced = structuredClone(remote);
        } catch (err) {
        } finally {
            this.busy = false;
        }
    }

    async writeConfig(): Promise<void> {
        if (!this.transport || this.busy || this.config === undefined) return;
        this.busy = true;

        try {
            const snapshot = structuredClone($state.snapshot(this.config));
            await this.transport.writeConfig(snapshot);
            this.lastSynced = structuredClone(snapshot);
        } catch (err) {
        } finally {
            this.busy = false;
        }
    }
}

export const sensor = new Sensor(new WebBluetoothTransport());