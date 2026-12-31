

export type MeasurementUnits = "metric" | "imperial";

export const SMPSettingTPMSRoleUNKNOWN = 0x00;
export const SMPSettingTPMSRoleFRONT = 0x01;
export const SMPSettingTPMSRoleREAR = 0x02;
export type SMPSettingTPMSRole =
    typeof SMPSettingTPMSRoleUNKNOWN |
    typeof SMPSettingTPMSRoleFRONT |
    typeof SMPSettingTPMSRoleREAR;

export const SMPSettingTPMSPaddingQ = 0xff;
export const SMPSettingTPMSPaddingS = 0x00;
export type SMPSettingTPMSPadding =
    typeof SMPSettingTPMSPaddingQ |
    typeof SMPSettingTPMSPaddingS;

export const SMPSettingTPMSTypeQ = 0x03;
export const SMPSettingTPMSTypeS = 0x05;
export type SMPSettingTPMSType =
    typeof SMPSettingTPMSTypeQ |
    typeof SMPSettingTPMSTypeS;

export const SMPSettingDevSPIPolarityUNCONFIGURED = 0x00;
export const SMPSettingDevSPIPolarityNEW = 0x01;
export const SMPSettingDevSPIPolarityCLASSIC = 0x02;
export type SMPSettingDevSPIPolarity =
    typeof SMPSettingDevSPIPolarityUNCONFIGURED |
    typeof SMPSettingDevSPIPolarityNEW |
    typeof SMPSettingDevSPIPolarityCLASSIC;

export const TPMSRoleUNKNOWN = null;
export const TPMSRoleFRONT = "front";
export const TPMSRoleREAR = "rear";
export type TPMSRole =
    typeof TPMSRoleUNKNOWN |
    typeof TPMSRoleFRONT |
    typeof TPMSRoleREAR;

export const TPMSProtocolVariantQ = "Q";
export const TPMSProtocolVariantS = "S";
export type TPMSProtocolVariant =
    typeof TPMSProtocolVariantQ |
    typeof TPMSProtocolVariantS;

export const SensorHardwareVariantUNCONFIGURED = null;
export const SensorHardwareVariantCLASSIC = "classic"; /* active low interrupt pin */
export const SensorHardwareVariantNEW = "new"; /* active high interrupt pin; no wake state signal */
export type SensorHardwareVariant =
    typeof SensorHardwareVariantUNCONFIGURED |
    typeof SensorHardwareVariantCLASSIC |
    typeof SensorHardwareVariantNEW;


export interface SensorTelemetry {
    pressure_hpa?: number | undefined;
    temperature_c?: number | undefined;
    battery?: number | undefined;
};

export interface SensorConfigData {
    sensorId: number;
    role: TPMSRole;
    alarmRange: [number, number];
    protocol: TPMSProtocolVariant;
    hardware: SensorHardwareVariant;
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

// export interface SensorTransport {
//     connect(onDisconnect: () => void): Promise<void>;
//     disconnect(): Promise<void>;
//     readConfig(): Promise<SensorConfigData>;
//     writeConfig(config: SensorConfigData): Promise<void>;
//     // subscribe GATT characteristics notify updates; returns unsubscribe function
//     // onUpdate method takes partial/fragments of SensorTelemetry objects
//     subscribeTelemetry(onUpdate: TelemetryListener): () => void;
// };

export type TransportCallback = () => void;
export type TransportDisconnectCallback = (error: string) => void;
export type TransportImageUploadErrorCallback = (error: string, errorCode: Number, consecutiveTimeouts: Number, totalTimeouts: Number) => void;
export type TransportImageUploadFinishedCallback = (bytesTotal: Number, elapsedSeconds: Number, avgKbps: Number) => void;
export type TransportImageUploadProgressCallback = (percentage: Number, kbps: Number, etaSeconds: Number, bytesSent: Number, bytesTotal: Number, statsReady: Boolean, timeoutAdjusted: Number, newTimeout: Number) => void;

export type SMPMessage = {
    op: number;
    group: number;
    id: number;
    data: unknown;
    length: number;
};
export type SMPCallback = (msg: SMPMessage) => void;

export type TelemetryListener = (reading: SensorTelemetry) => void;

export interface SensorTransport {
    //// inherited from MCUManager
    // connection management
    connect(filters?: BluetoothLEScanFilter[]): Promise<void>;
    disconnect(): Promise<void>;

    // connection state callbacks
    onConnecting(cb: TransportCallback | null): this;
    onConnect(cb: TransportCallback | null): this;
    onDisconnect(cb: TransportDisconnectCallback | null): this;

    // SMP message callback
    onMessage(cb: SMPCallback): this;

    // image handling callbacks
    onImageUploadCancelled(cb: TransportCallback | null): this;
    onImageUploadError(cb: TransportImageUploadErrorCallback | null): this;
    onImageUploadFinished(cb: TransportImageUploadFinishedCallback | null): this;
    onImageUploadProgress(cb: TransportImageUploadProgressCallback | null): this;

    imageInfo(image: buffer); //TODO: return type

    // SMP commands; get results from onMessage callback
    // TODO: correlate responses with _seq number and promise api
    smpEcho(message: string): Promise<void>;
    cmdReset(): Promise<void>;

    cmdImageState(): Promise<void>;
    cmdImageErase(): Promise<void>;
    cmdImageTest(hash: string): Promise<void>;
    cmdImageConfirm(hash: string): Promise<void>;

    //// extension
    cmdConfigRead(key: string): Promise<void>;
    cmdConfigWrite(key: string, val: Uint8Array): Promise<void>;
    cmdConfigDelete(key: string): Promise<void>;
    cmdConfigCommit(): Promise<void>;
    cmdConfigLoad(): Promise<void>;
    cmdConfigSave(subtree?: string): Promise<void>;

    // subscribe GATT characteristics notify updates
    subscribeTelemetry(): void;
    unsubscribeTelemetry(): void;
    // callback shall take partial/fragments of SensorTelemetry objects
    onTelemetry(cb: TelemetryListener | null): this;
};

