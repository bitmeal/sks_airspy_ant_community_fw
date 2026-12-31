import { TelemetryListener, SensorTelemetry, SensorTransport } from '#lib/types';
import { MCUManager } from 'mcumgr-web';
import { SMP } from '#lib/ble/smp';

export class webBluetoothTransport extends MCUManager implements SensorTransport {
    _sendTelemetry: Boolean = false
    _telemetryCallback: TelemetryListener = null;

    _telemetryNotificationAbortController: AbortController | undefined = undefined;

    BT_SVC_ESS = BluetoothUUID.getService('environmental_sensing');
    BT_CHX_PRS = BluetoothUUID.getCharacteristic('pressure');
    BT_CHX_TMP = BluetoothUUID.getCharacteristic('temperature');

    BT_SVC_BAS = BluetoothUUID.getService('battery_service');
    BT_CHX_BAL = BluetoothUUID.getCharacteristic('battery_level');

    constructor() {
        super();
    }

    async _requestDevice(filters) {
        const params = {
            acceptAllDevices: true,
            optionalServices: [
                this.SERVICE_UUID,
                this.BT_SVC_BAS,
                this.BT_SVC_ESS
            ]
        };
        if (filters) {
            params.filters = filters;
            params.acceptAllDevices = false;
        }
        return navigator.bluetooth.requestDevice(params);
    }

    // cmdReset() {
    //     return this._sendMessage(MGMT_OP_WRITE, MGMT_GROUP_ID_OS, OS_MGMT_ID_RESET);
    // }

    cmdConfigRead(key: string): Promise<void> {
        return this._sendMessage(
            SMP.MGMT_OP_READ, SMP.MGMT_GROUP_ID_CONFIG, SMP.CONFIG_MGMT_ID_READ_WRITE,
            { name: key }
        );
    }

    cmdConfigWrite(key: string, val: Uint8Array): Promise<void> {
        return this._sendMessage(
            SMP.MGMT_OP_WRITE, SMP.MGMT_GROUP_ID_CONFIG, SMP.CONFIG_MGMT_ID_READ_WRITE,
            {
                name: key,
                val: val
            }
        );
    }

    cmdConfigDelete(key: string): Promise<void> {
        return this._sendMessage(
            SMP.MGMT_OP_WRITE, SMP.MGMT_GROUP_ID_CONFIG, SMP.CONFIG_MGMT_ID_DELETE,
            { name: key }
        );
    }

    cmdConfigCommit(): Promise<void> {
        return this._sendMessage(SMP.MGMT_OP_WRITE, SMP.MGMT_GROUP_ID_CONFIG, SMP.CONFIG_MGMT_ID_COMMIT, {});
    }

    cmdConfigLoad(): Promise<void> {
        return this._sendMessage(SMP.MGMT_OP_READ, SMP.MGMT_GROUP_ID_CONFIG, SMP.CONFIG_MGMT_ID_LOAD_SAVE, {});
    }
    cmdConfigSave(subtree?: string): Promise<void> {
        return this._sendMessage(
            SMP.MGMT_OP_WRITE, SMP.MGMT_GROUP_ID_CONFIG, SMP.CONFIG_MGMT_ID_LOAD_SAVE,
            subtree ? { name: subtree } : {}
        );
    }

    _btChxNotificationEventHandler(event: Event) : void {
        const chx = event.target as BluetoothRemoteGATTCharacteristic;
        // console.log(chx);
        let telemetry: SensorTelemetry = {};
        switch(chx.uuid) {
            case this.BT_CHX_BAL: {
                let value = chx.value.getUint8(0);
                Object.assign(telemetry, {
                    battery: ((value == 0xff || value == 0) ? undefined : value)
                });
                break;
            }
            case this.BT_CHX_PRS: {
                let value = chx.value.getInt16(0, true);
                Object.assign(telemetry, {
                    pressure_hpa: ((value == 0xffff || value == -1) ? undefined : value)
                });
                break;
            }
            case this.BT_CHX_TMP: {
                // TODO: change temperature invalid marker; 0xFF == -1; blows at -1 deg C
                let value = chx.value.getInt8(0);
                Object.assign(telemetry, {
                    temperature_c: ((value == 0xff || value == -1) ? undefined : value)
                });
                break;
            }
            default:
                break;
        };

        if (this._telemetryCallback) {
            this._telemetryCallback(telemetry);
        }
    }

    // subscribe GATT characteristics notify updates
    async subscribeTelemetry() {
        console.log('subscribing to telemetry');
        if (!this._device) { 
            console.log('this._device not available');
            return;
        }
        // if (!this._device?.gatt?.connected) {
        //     await this._device.gatt.connect();
        // }

        let bas = await this._device.gatt.getPrimaryService(this.BT_SVC_BAS);
        let bal = await bas.getCharacteristic(this.BT_CHX_BAL);

        let ess = await this._device.gatt.getPrimaryService(this.BT_SVC_ESS);
        let prs = await ess.getCharacteristic(this.BT_CHX_PRS);
        let tmp = await ess.getCharacteristic(this.BT_CHX_TMP);

        this._telemetryNotificationAbortController = new AbortController();

        bal.addEventListener(
            'characteristicvaluechanged',
            this._btChxNotificationEventHandler.bind(this),
            { signal: this._telemetryNotificationAbortController.signal }
        );
        prs.addEventListener(
            'characteristicvaluechanged',
            this._btChxNotificationEventHandler.bind(this),
            { signal: this._telemetryNotificationAbortController.signal }
        );
        tmp.addEventListener(
            'characteristicvaluechanged',
            this._btChxNotificationEventHandler.bind(this),
            { signal: this._telemetryNotificationAbortController.signal }
        );

        await bal.startNotifications();
        await prs.startNotifications();
        await tmp.startNotifications();
    }

    async unsubscribeTelemetry() {
        if (this._telemetryNotificationAbortController) {
            this._telemetryNotificationAbortController.abort();
        }

        if (this._device?.gatt?.connected) {
            let bas = await this._device.gatt.getPrimaryService(this.BT_SVC_BAS);
            let bal = await bas.getCharacteristic(this.BT_CHX_BAL);

            let ess = await this._device.gatt.getPrimaryService(this.BT_SVC_ESS);
            let prs = await ess.getCharacteristic(this.BT_CHX_PRS);
            let tmp = await ess.getCharacteristic(this.BT_CHX_TMP);

            await bal.stopNotifications();
            await prs.stopNotifications();
            await tmp.stopNotifications();
        }
    }

    onTelemetry(callback: TelemetryListener) {
        this._telemetryCallback = callback;
        return this;
    }
};