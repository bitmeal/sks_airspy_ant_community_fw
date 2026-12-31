import {
    SMPSettingDevSPIPolarity, SMPSettingDevSPIPolarityUNCONFIGURED, SMPSettingDevSPIPolarityNEW, SMPSettingDevSPIPolarityCLASSIC,
    SMPSettingTPMSType, SMPSettingTPMSTypeQ, SMPSettingTPMSTypeS,
    SMPSettingTPMSPadding, SMPSettingTPMSPaddingQ, SMPSettingTPMSPaddingS,
    SMPSettingTPMSRole, SMPSettingTPMSRoleUNKNOWN, SMPSettingTPMSRoleFRONT, SMPSettingTPMSRoleREAR,
    SensorHardwareVariant, SensorHardwareVariantUNCONFIGURED, SensorHardwareVariantCLASSIC, SensorHardwareVariantNEW,
    TPMSProtocolVariant, TPMSProtocolVariantQ, TPMSProtocolVariantS,
    TPMSRole, TPMSRoleUNKNOWN, TPMSRoleFRONT, TPMSRoleREAR
} from '#lib/types';

// has to reflect settings.c and types.ts
export const settings = {
    'dev/id': {
        encoder: (value: number): Uint8Array => {
            let buffer = new ArrayBuffer(2);
            new DataView(buffer, 0).setUint16(0, value, true);
            return new Uint8Array(buffer);
        },
        decoder: (arr: Uint8Array): Number => {
            return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint16(0, true);
        },
        toSetting: (value: number): number => { return value; },
        fromSetting: (value: number): number => { return value; }
    },

    'dev/bt_timeout': {
        encoder: (value: number): Uint8Array => {
            let buffer = new ArrayBuffer(8);
            new DataView(buffer, 0).setBigUint64(0, BigInt(value), true);
            return new Uint8Array(buffer);
        },
        decoder: (arr: Uint8Array): Number => {
            return Number(new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getBigUint64(0, true));
        },
        toSetting: (value: number) => { return value; },
        fromSetting: (value: number) => { return value; }
    },

    'dev/spi_polarity': {
        encoder: (value: SMPSettingDevSPIPolarity): Uint8Array => {
            let buffer = new ArrayBuffer(1);
            new DataView(buffer, 0).setUint8(0, Number(value));
            return new Uint8Array(buffer);
        },
        decoder: (arr: Uint8Array): SMPSettingDevSPIPolarity => {
            return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint8(0);
        },
        toSetting: (value: SensorHardwareVariant): SMPSettingDevSPIPolarity => {
            switch (value) {
                case SensorHardwareVariantCLASSIC:
                    return SMPSettingDevSPIPolarityCLASSIC;
                case SensorHardwareVariantNEW:
                    return SMPSettingDevSPIPolarityNEW;
                default:
                    return SMPSettingDevSPIPolarityUNCONFIGURED;
            }
        },
        fromSetting: (value: SMPSettingDevSPIPolarity): SensorHardwareVariant => {
            switch (value) {
                case SMPSettingDevSPIPolarityCLASSIC:
                    return SensorHardwareVariantCLASSIC;
                case SMPSettingDevSPIPolarityNEW:
                    return SensorHardwareVariantNEW;
                default:
                    return SensorHardwareVariantUNCONFIGURED;
            }
        }
    },



    'tpms/role': {
        encoder: (value: SMPSettingTPMSRole): Uint8Array => {
            let buffer = new ArrayBuffer(1);
            new DataView(buffer, 0).setUint8(0, value);
            return new Uint8Array(buffer);
        },
        decoder: (arr: Uint8Array) => {
            return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint8(0);
        },
        toSetting: (value: TPMSRole): SMPSettingTPMSRole => {
            switch (value) {
                case TPMSRoleFRONT:
                    return SMPSettingTPMSRoleFRONT;
                case TPMSRoleREAR:
                    return SMPSettingTPMSRoleREAR;
                default:
                    return SMPSettingTPMSRoleUNKNOWN;
            }
        },
        fromSetting: (value: SMPSettingTPMSRole): TPMSRole => {
            switch (value) {
                case SMPSettingTPMSRoleFRONT:
                    return TPMSRoleFRONT;
                case SMPSettingTPMSRoleREAR:
                    return TPMSRoleREAR;
                default:
                    return TPMSRoleUNKNOWN;
            }
        }
    },

    'tpms/alarm/low': {
        encoder: (value: number): Uint8Array => {
            let buffer = new ArrayBuffer(2);
            new DataView(buffer, 0).setUint16(0, value, true);
            return new Uint8Array(buffer);
        },
        decoder: (arr: Uint8Array) => {
            return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint16(0, true);
        },
        toSetting: (value: number): number => { return value; },
        fromSetting: (value: number): number => { return value; }
    },
    'tpms/alarm/high': {
        encoder: (value: number): Uint8Array => {
            let buffer = new ArrayBuffer(2);
            new DataView(buffer, 0).setUint16(0, value, true);
            return new Uint8Array(buffer);
        },
        decoder: (arr: Uint8Array) => {
            return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint16(0, true);
        },
        toSetting: (value: number): number => { return value; },
        fromSetting: (value: number): number => { return value; }
    },

    'tpms/ambcomp': {
        encoder: (value: number): Uint8Array => {
            let buffer = new ArrayBuffer(2);
            new DataView(buffer, 0).setUint16(0, value, true);
            return new Uint8Array(buffer);
        },
        decoder: (arr: Uint8Array) => {
            return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint16(0, true);
        },
        toSetting: (value: number): number => { return value; },
        fromSetting: (value: number): number => { return value; }
    },

    // need to set tpms/type & tpms/padding
    'tpms/type': {
        encoder: (value: SMPSettingTPMSType): Uint8Array => {
            let buffer = new ArrayBuffer(1);
            new DataView(buffer, 0).setUint8(0, value);
            return new Uint8Array(buffer);
        },
        decoder: (arr: Uint8Array) => {
            return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint8(0);
        },
        toSetting: (value: TPMSProtocolVariant): SMPSettingTPMSType => {
            switch (value) {
                case TPMSProtocolVariantS:
                    return SMPSettingTPMSTypeS;
                default:
                    return SMPSettingTPMSTypeQ;
            }
        },
        fromSetting: (value: SMPSettingTPMSType): TPMSProtocolVariant => {
            switch (value) {
                case SMPSettingTPMSTypeS:
                    return TPMSProtocolVariantS;
                default:
                    return TPMSProtocolVariantQ;
            }
        }
    },
    'tpms/padding': {
        encoder: (value: SMPSettingTPMSPadding): Uint8Array => {
            return value;
        },
        decoder: (arr: Uint8Array) => {
            return arr;
        },
        toSetting: (value: TPMSProtocolVariant): SMPSettingTPMSPadding => {
            switch (value) {
                case TPMSProtocolVariantS:
                    return SMPSettingTPMSPaddingS;
                default:
                    return SMPSettingTPMSPaddingQ;
            }
        },
        fromSetting: (value: SMPSettingTPMSPadding): TPMSProtocolVariant => {
            switch (value) {
                case SMPSettingTPMSPaddingS:
                    return TPMSProtocolVariantS;
                default:
                    return TPMSProtocolVariantQ;
            }
        }
    },
}