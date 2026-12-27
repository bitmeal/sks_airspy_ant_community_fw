import { TelemetryListener, SensorTelemetry, SensorTransport } from '#lib/types';
import { MCUManager } from 'mcumgr-web';
import { SMP } from '#lib/ble/smp';

export class webBluetoothTransport extends MCUManager implements SensorTransport {
    _sendTelemetry: Boolean = false
    _telemetryCallback: TelemetryListener = null;

    _characteristicESSPressure = null;
    _characteristicESSTemperature = null;
    _characteristicBASBattery = null;

    constructor() {
        super();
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

    cmdConfigWrite(key: string, val: ArrayBuffer): Promise<void> {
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

    // subscribe GATT characteristics notify updates
    subscribeTelemetry() {
        // TODO

        // BluetoothUUID.getService('environmental_sensing');
        // BluetoothUUID.getCharacteristic('pressure');
        // BluetoothUUID.getCharacteristic('temperature');

        // BluetoothUUID.getService('battery_service');
        // BluetoothUUID.getCharacteristic('battery_level');
    }

    unsubscribeTelemetry() {
        // TODO: needs notification callbacks first

        // [
        //     this._characteristicESSPressure,
        //     this._characteristicESSTemperature,
        //     this._characteristicBASBattery
        // ]
        // .forEach((c) => {
        //     if (c) {
        //         c.stopNotifications()
        //             .then(_ => {
        //                 log('> Notifications stopped');
        //                 myCharacteristic.removeEventListener('characteristicvaluechanged',
        //                     handleNotifications);
        //             })
        //             .catch(error => {
        //                 log('Argh! ' + error);
        //             });

        //     }
        // });

    }

    onTelemetry(callback: TelemetryListener) {
        this._telemetryCallback = callback;
        return this;
    }
};