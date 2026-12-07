import { SensorConfigData, TelemetryListener, SensorTelemetry, SensorTransport } from '#lib/types';

// TODO: IS MOCK!!!
export class WebBluetoothTransport implements SensorTransport {
    config: SensorConfigData = {
        sensorId: 9942,
        role: 'front',
        alarmRange: [1.9, 2.6],
        protocol: 'Q',
        hardware: 'TL',
        timeout: 30,
        compensation: 1013
    };

    telemetry: SensorTelemetry = {
        pressure_hpa: 2100,
        temperature_c: 20,
        battery: 91,
    };

    private listeners = new Set<TelemetryListener>();
    private onDisconnect = () => { };

    sendTelemetry = false;
    dispatchTelemetry() {
        if (!this.sendTelemetry) return;
        this.listeners.forEach((listener) => { listener(this.telemetry) });
        setTimeout(() => { this.dispatchTelemetry(); }, 2000);
    };

    async connect(onDisconnect: () => void) {
        this.onDisconnect = onDisconnect;
    };

    async disconnect() {
        this.sendTelemetry = false;
        this.listeners.clear();
        this.onDisconnect();
    };

    async readConfig() {
        return structuredClone(this.config);
    };

    async writeConfig(next: SensorConfigData) {
        this.config = structuredClone(next);
    };

    subscribeTelemetry(onUpdate: TelemetryListener) {
        this.listeners.add(onUpdate);
        this.sendTelemetry = true;
        this.dispatchTelemetry();
        return () => this.listeners.delete(onUpdate);
    };
};