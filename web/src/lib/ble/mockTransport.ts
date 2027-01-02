import { webBluetoothTransport } from '#lib/ble/webBluetoothTransport';
import { SMPSettingDevSPIPolarityNEW, SMPSettingTPMSTypeS, SMPSettingTPMSRoleFRONT } from '#lib/types';
import { TelemetryListener, SensorTelemetry, SensorTransport } from '#lib/types';
import { MCUManager } from 'mcumgr-web';
import { SMP } from '#lib/ble/smp';
import { settings } from '#lib/ble/settings';

const DEFAULT_setting = {
    'dev/id': 9942,
    'tpms/role': SMPSettingTPMSRoleFRONT,
    'tpms/alarm/low': 1900,
    'tpms/alarm/high': 2600,
    'tpms/type': SMPSettingTPMSTypeS,
    'tpms/padding': SMPSettingTPMSTypeS,
    'dev/spi_polarity': SMPSettingDevSPIPolarityNEW,
    'dev/bt_timeout': 30000,
    'tpms/ambcomp': 1013
};



export class mockTransport extends webBluetoothTransport implements SensorTransport {
    // _setting = {
    //     'dev/id': 9942,
    //     'tpms/role': SMPSettingTPMSRoleFRONT,
    //     'tpms/alarm/low': 1900,
    //     'tpms/alarm/high': 2600,
    //     'tpms/type': SMPSettingTPMSTypeS,
    //     'tpms/padding': SMPSettingTPMSTypeS,
    //     'dev/spi_polarity': SMPSettingDevSPIPolarityNEW,
    //     'dev/bt_timeout': 30000,
    //     'tpms/ambcomp': 1013
    // };
    _setting = DEFAULT_setting;
    _setting_storage = DEFAULT_setting;

    _telemetry: SensorTelemetry = {
        pressure_hpa: 2100,
        temperature_c: 20,
        battery: 91,
    };

    _connect_timeout: Number = 2000;
    _sendTelemetry: Boolean = false
    _telemetryCallback: TelemetryListener = null;

    constructor(connect_timeout = 1000) {
        super();
        this._connect_timeout = connect_timeout;
    }

    connect(filters?: BluetoothLEScanFilter[]) {
        if (this._connectingCallback) { this._connectingCallback(); }
        setTimeout(async () => {
            this._device = { name: 'Airspy' };
            await this._connected();
        }, this._connect_timeout);
    }

    disconnect() {
        this._userRequestedDisconnect = true;
        return this._disconnected();
    }

    // short circuit to empty message and zero length
    // to mock meaningful responses, make cmdXXX methods call _messageCallback
    async _sendMessage(op: number, group: number, id: number, _data: unknown) {
        if (this._messageCallback) {
            let _message = {
                op: op + 1,
                group,
                id,
                data: {},
                length: 0
            };
            this._messageCallback(_message);
        }
    };
    // _notification(event) { };
    // _processMessage(message) { };

    smpEcho(message: string) {
        if (this._messageCallback) {
            let _message = {
                op: SMP.MGMT_OP_WRITE_RSP,
                group: SMP.MGMT_GROUP_ID_OS,
                id: SMP.OS_MGMT_ID_ECHO,
                data: { r: message },
                length: 0
            };
            this._messageCallback(_message);
        }
        return new Promise<void>((_) => { });
    };

    cmdImageState() {
        if (this._messageCallback) {
            let _message = {
                op: SMP.MGMT_OP_READ_RSP,
                group: SMP.MGMT_GROUP_ID_IMAGE,
                id: SMP.IMG_MGMT_ID_STATE,
                data: {
                    images: [
                        {
                            slot: 0,
                            version: "1.4.0",
                            bootable: true,
                            confirmed: true,
                            pending: false,
                            active: true,
                            permanent: false
                        },
                        {
                            slot: 1,
                            version: "1.3.3",
                            bootable: true,
                            pending: true
                        }
                    ]
                },
                length: 0
            };
            this._messageCallback(_message);
        }
        return new Promise<void>((_) => { });
    };

    cmdConfigRead(key: string) {
        if (this._messageCallback) {
            let _message = {
                op: SMP.MGMT_OP_READ_RSP,
                group: SMP.MGMT_GROUP_ID_CONFIG,
                id: SMP.CONFIG_MGMT_ID_READ_WRITE,
                data: { val: settings[key].encoder(this._setting[key]) },
                length: 0
            };
            this._messageCallback(_message);
        }
        return new Promise<void>((_) => { });
    };
    cmdConfigWrite(key: string, val: Uint8Array) {
        this._setting[key] = settings[key].decoder(val);
        if (this._messageCallback) {
            let _message = {
                op: SMP.MGMT_OP_WRITE_RSP,
                group: SMP.MGMT_GROUP_ID_CONFIG,
                id: SMP.CONFIG_MGMT_ID_READ_WRITE,
                data: {},
                length: 0
            };
            this._messageCallback(_message);
        }
        return new Promise<void>((_) => { });
    };
    cmdConfigDelete(key: string) {
        delete this._setting_storage[key];
        delete this._setting[key];
        if (this._messageCallback) {
            let _message = {
                op: SMP.MGMT_OP_WRITE_RSP,
                group: SMP.MGMT_GROUP_ID_CONFIG,
                id: SMP.CONFIG_MGMT_ID_DELETE,
                data: {},
                length: 0
            };
            this._messageCallback(_message);
        }
        return new Promise<void>((_) => { });
    };
    cmdConfigCommit() {
        if (this._messageCallback) {
            let _message = {
                op: SMP.MGMT_OP_WRITE_RSP,
                group: SMP.MGMT_GROUP_ID_CONFIG,
                id: SMP.CONFIG_MGMT_ID_COMMIT,
                data: {},
                length: 0
            };
            this._messageCallback(_message);
        }
        return new Promise<void>((_) => { });
    };
    cmdConfigLoad() {
        this._setting = this._setting_storage;
        if (this._messageCallback) {
            let _message = {
                op: SMP.MGMT_OP_READ_RSP,
                group: SMP.MGMT_GROUP_ID_CONFIG,
                id: SMP.CONFIG_MGMT_ID_LOAD_SAVE,
                data: {},
                length: 0
            };
            this._messageCallback(_message);
        }
        return new Promise<void>((_) => { });
    };
    cmdConfigSave(subtree?: string) {
        if (subtree) {

            Object
                .keys(this._setting)
                .filter((k) => k.startsWith(subtree))
                .forEach((k) => {
                    this._setting_storage[k] = this._setting[k];
                })
        }
        else {
            this._setting_storage = this._setting;
        }
        if (this._messageCallback) {
            let _message = {
                op: SMP.MGMT_OP_WRITE_RSP,
                group: SMP.MGMT_GROUP_ID_CONFIG,
                id: SMP.CONFIG_MGMT_ID_LOAD_SAVE,
                data: {},
                length: 0
            };
            this._messageCallback(_message);
        }
        return new Promise<void>((_) => { });
    };

    onTelemetry(callback: TelemetryListener) {
        this._telemetryCallback = callback;
        return this;
    }

    _dispatchTelemetry() {
        if (!this._sendTelemetry) return;
        this._telemetryCallback(this._telemetry);
        setTimeout(() => { this._dispatchTelemetry(); }, 2000);
    };

    subscribeTelemetry() {
        this._sendTelemetry = true;
        this._dispatchTelemetry();
    };

    unsubscribeTelemetry() {
        this._sendTelemetry = false;
    };

};