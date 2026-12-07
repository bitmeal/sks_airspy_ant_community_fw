
export type VehicleRole = "front" | "" | "rear";

export type MeasurementUnits = "metric" | "imperial";

export type TPMSProtocolVariant = "Q" | "S";

/*
* classic: active low interrupt pin
* new: active high interrupt pin; no wake state signal
*/
export type SensorHardwareVariant = "classic" | "new";


export interface SensorTelemetry {
    pressure_hpa?: number | null;
    temperature_c?: number | null;
    battery?: number | null;
};

export interface SensorConfigData {
    sensorId: number;
    role: 'front' | '' | null | 'rear';
    alarmRange: [number, number];
    protocol: 'Q' | 'S';
    hardware: 'OLD' | 'TL';
    timeout: number;
    compensation: number;
};

export interface SensorSession {
    connected: boolean;
    busy: boolean;
    dirty: boolean;

    telemetry: SensorTelemetry;
    config: SensorConfigData | undefined;
    lastSynced: SensorConfigData | undefined;

    // transport: SensorTransport | undefined; // private

    connect(): Promise<void>;
    disconnect(): Promise<void>;
    readConfig(): Promise<void>;
    writeConfig(config: SensorConfigData): Promise<void>;
};

export type TelemetryListener = (reading: SensorTelemetry) => void;

export interface SensorTransport {
    connect(onDisconnect: () => void): Promise<void>;
    disconnect(): Promise<void>;
    readConfig(): Promise<SensorConfigData>;
    writeConfig(config: SensorConfigData): Promise<void>;
    // subscribe GATT characteristics notify updates; returns unsubscribe function
    // onUpdate method takes partial/fragments of SensorTelemetry objects
    subscribeTelemetry(onUpdate: TelemetryListener): () => void;
};
