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
        encoder: (value: number): ArrayBuffer => {
            let buffer = new ArrayBuffer(2);
            new DataView(buffer, 0).setUint16(0, value);
            return buffer;
        },
        decoder: (buffer: ArrayBuffer): Number => {
            return new DataView(buffer, 0).getUint16(0);
        },
        toSetting: (value: number): number => { return value; },
        fromSetting: (value: number): number => { return value; }
    },

    'dev/bt_timeout': {
        encoder: (value: number): ArrayBuffer => {
            let buffer = new ArrayBuffer(8);
            new DataView(buffer, 0).setBigUint64(0, BigInt(value));
            return buffer;
        },
        decoder: (buffer: ArrayBuffer): Number => {
            return Number(new DataView(buffer, 0).getBigUint64(0));
        },
        toSetting: (value: number) => { return value; },
        fromSetting: (value: number) => { return value; }
    },

    'dev/spi_polarity': {
        encoder: (value: SMPSettingDevSPIPolarity): ArrayBuffer => {
            let buffer = new ArrayBuffer(1);
            new DataView(buffer, 0).setUint8(0, Number(value));
            return buffer;
        },
        decoder: (buffer: ArrayBuffer): SMPSettingDevSPIPolarity => {
            return new DataView(buffer, 0).getUint8(0);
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
        encoder: (value: SMPSettingTPMSRole) => {
            let buffer = new ArrayBuffer(1);
            new DataView(buffer, 0).setUint8(0, value);
            return buffer;
        },
        decoder: (buffer: ArrayBuffer) => {
            return new DataView(buffer, 0).getUint8(0);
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
        encoder: (value: number) => {
            let buffer = new ArrayBuffer(2);
            new DataView(buffer, 0).setUint16(0, value);
            return buffer;
        },
        decoder: (buffer: ArrayBuffer) => {
            return new DataView(buffer, 0).getUint16(0);
        },
        toSetting: (value: number): number => { return value; },
        fromSetting: (value: number): number => { return value; }
    },
    'tpms/alarm/high': {
        encoder: (value: number) => {
            let buffer = new ArrayBuffer(2);
            new DataView(buffer, 0).setUint16(0, value);
            return buffer;
        },
        decoder: (buffer: ArrayBuffer) => {
            return new DataView(buffer, 0).getUint16(0);
        },
        toSetting: (value: number): number => { return value; },
        fromSetting: (value: number): number => { return value; }
    },

    'tpms/ambcomp': {
        encoder: (value: number) => {
            let buffer = new ArrayBuffer(2);
            new DataView(buffer, 0).setUint16(0, value);
            return buffer;
        },
        decoder: (buffer: ArrayBuffer) => {
            return new DataView(buffer, 0).getUint16(0);
        },
        toSetting: (value: number): number => { return value; },
        fromSetting: (value: number): number => { return value; }
    },

    // need to set tpms/type & tpms/padding
    'tpms/type': {
        encoder: (value: SMPSettingTPMSType) => {
            let buffer = new ArrayBuffer(1);
            new DataView(buffer, 0).setUint8(0, value);
            return buffer;
        },
        decoder: (buffer: ArrayBuffer) => {
            return new DataView(buffer, 0).getUint8(0);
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
        encoder: (value: SMPSettingTPMSPadding) => {
            return value;
        },
        decoder: (buffer: ArrayBuffer) => {
            return buffer;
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