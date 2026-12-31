import { SMP } from '#lib/ble/smp';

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

export type ImageState = {
    image?: number,
    slot: number,
    version: string,
    hash?: Uint8Array,
    bootable?: boolean,
    pending?: boolean,
    confirmed?: boolean,
    active?: boolean,
    permanent?: boolean
};

export type SMPImageStateResponse = {
    images: ImageState[],
    splitStatus?: number
}

export type MCUBootImageTLV =
    SMP.MCUBOOT_IMAGE_TLV_KEYHASH |
    SMP.MCUBOOT_IMAGE_TLV_PUBKEY |
    SMP.MCUBOOT_IMAGE_TLV_SHA256 |
    SMP.MCUBOOT_IMAGE_TLV_SHA384 |
    SMP.MCUBOOT_IMAGE_TLV_SHA512 |
    SMP.MCUBOOT_IMAGE_TLV_RSA2048_PSS |
    SMP.MCUBOOT_IMAGE_TLV_ECDSA224 |
    SMP.MCUBOOT_IMAGE_TLV_ECDSA_SIG |
    SMP.MCUBOOT_IMAGE_TLV_RSA3072_PSS |
    SMP.MCUBOOT_IMAGE_TLV_ED25519 |
    SMP.MCUBOOT_IMAGE_TLV_SIG_PURE |
    SMP.MCUBOOT_IMAGE_TLV_ENC_RSA2048 |
    SMP.MCUBOOT_IMAGE_TLV_ENC_KW |
    SMP.MCUBOOT_IMAGE_TLV_ENC_EC256 |
    SMP.MCUBOOT_IMAGE_TLV_ENC_X25519 |
    SMP.MCUBOOT_IMAGE_TLV_ENC_X25519_SHA512 |
    SMP.MCUBOOT_IMAGE_TLV_DEPENDENCY |
    SMP.MCUBOOT_IMAGE_TLV_SEC_CNT |
    SMP.MCUBOOT_IMAGE_TLV_BOOT_RECORD |
    SMP.MCUBOOT_IMAGE_TLV_DECOMP_SIZE |
    SMP.MCUBOOT_IMAGE_TLV_DECOMP_SHA |
    SMP.MCUBOOT_IMAGE_TLV_DECOMP_SIGNATURE |
    SMP.MCUBOOT_IMAGE_TLV_COMP_DEC_SIZE |
    SMP.MCUBOOT_IMAGE_TLV_UUID_VID |
    SMP.MCUBOOT_IMAGE_TLV_UUID_CID;

type MCUBootImageTags = Partial<Record<MCUBootImageTLV, Uint8Array>>;
export type MCUBootImageInfo = {
    imageSize: number,
    version: string,
    hash: string,
    tags?: MCUBootImageTags,
    hashValid?: boolean
}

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

    imageInfo(image: ArrayBuffer): Promise<MCUBootImageInfo>;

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

