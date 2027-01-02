import {    SensorConfigData, SensorTelemetry, SensorTransport, SensorSession,
            SMPMessage, SMPCallback, SMPImageStateResponse
        } from '#lib/types';
import { webBluetoothTransport } from '#lib/ble/webBluetoothTransport';
import { SMP } from '#lib/ble/smp';
import { settings } from '#lib/ble/settings';

export class Sensor implements SensorSession {
    connected = $state(false);
    busy = $state(false);

    telemetry = $state<SensorTelemetry>({});

    images = $state<SMPImageStateResponse | undefined>(undefined);

    config = $state<SensorConfigData | undefined>(undefined);
    lastSynced = $state<SensorConfigData | undefined>(undefined);
    dirty = $derived(JSON.stringify(this.config) !== JSON.stringify(this.lastSynced));

    private transport: SensorTransport | undefined = undefined;

    constructor(transport: SensorTransport) {
        this.transport = transport;

        this.transport.onConnecting(this.onConnecting.bind(this));
        this.transport.onConnect(this.onConnected.bind(this));
        this.transport.onDisconnect(this.onDisconnect.bind(this));

        this.transport.onMessage(this.onMessage.bind(this));
        this.transport.onTelemetry(this.onTelemetry.bind(this));
    }

    // handline callbacks from transport
    onConnecting() {
        this.connected = false;
        this.busy = true;
    }

    // _connectPromise = null;
    async onConnected() {
        // set connection state internally
        this.connected = true;
        this.busy = false;
        // this._disconnectPromise?.reject();
        // this._connectPromise?.resolve();

        // subscribe telemetry
        await this.transport.subscribeTelemetry();
        await this.readConfig();
        await this.readImageState();
        console.log(this.images);
    }

    // _disconnectPromise = null;
    onDisconnect() {
        // set connection state and report back
        this.connected = false;
        this.busy = false;
        // this._connectPromise?.reject();
        // this._disconnectPromise?.resolve();

        // cleanup data and session state
        this.telemetry = {};
        this.config = undefined;
        this.lastSynced = undefined;
    }

    onTelemetry(reading: SensorTelemetry) {
        this.telemetry = { ...this.telemetry, ...structuredClone(reading) };
    }

    smpMessageHandlers: ({ _uuid: string, group: number, id: number, handler: SMPCallback })[] = [];
    onMessage(msg: SMPMessage) {
        console.log(msg);
        console.log(this.smpMessageHandlers);

        let handlerIdx = this.smpMessageHandlers.findIndex((h) => {
            return (
                // h.op == msg.op &&
                h.group == msg.group &&
                h.id == msg.id
            ) || (
                    // h.op == null &&
                    h.group == null &&
                    h.id == null
                )
        });
        if (handlerIdx != -1) {
            // message handler: get, remove from list, call
            let handler = this.smpMessageHandlers[handlerIdx].handler;
            // let smpMessageHandlers = this.smpMessageHandlers.toSpliced(handlerIdx, 1);
            this.smpMessageHandlers.splice(handlerIdx, 1);
            handler(msg);
        }
        else {
            console.warn('unhandled SMP message:', msg);
        }
    }

    async connect(): Promise<void> {
        if (!this.transport || this.busy) return;
        // this.busy = true; // handled by onConnecting callback handler

        // this._connectPromise = Promise.withResolvers();
        return this.transport.connect();

        // return this._connectPromise.promise;
    }

    async disconnect(): Promise<void> {
        // this._disconnectPromise = Promise.withResolvers();

        await this.transport.unsubscribeTelemetry();
        return this.transport.disconnect();

        // return this._disconnectPromise.promise;
    }

    readSettingsValueByKey(key: string): Promise<unknown> {
        let handlers = settings[key] ?? null;
        if (!handlers) { throw ('unknown settings key: ' + key); }

        let resolver = Promise.withResolvers();
        let uuid = crypto.randomUUID();

        this.smpMessageHandlers.push({
            _uuid: uuid,
            group: SMP.MGMT_GROUP_ID_CONFIG,
            id: SMP.CONFIG_MGMT_ID_READ_WRITE,
            handler: (message: SMPMessage) => {
                let raw = handlers.decoder(message.data.val);
                let value = handlers.fromSetting(raw);
                console.log(`read: ${key}: ${value} (from: ${raw})`);
                resolver.resolve(value);
            }
        });

        this.transport.cmdConfigRead(key)
            .catch((err) => {
                this.smpMessageHandlers = this.smpMessageHandlers.filter((h) => h._uuid != uuid);
                resolver.reject();
                console.error(err);
            });

        return resolver.promise;
    }

    writeSettingsValueByKey(key: string, value: unknown): Promise<void> {
        let handlers = settings[key] ?? null;
        if (!handlers) { throw ('unknown settings key: ' + key); }

        let resolver = Promise.withResolvers<void>();
        let uuid = crypto.randomUUID();

        this.smpMessageHandlers.push({
            _uuid: uuid,
            group: SMP.MGMT_GROUP_ID_CONFIG,
            id: SMP.CONFIG_MGMT_ID_READ_WRITE,
            handler: (message: SMPMessage) => {
                if (Object.keys(message.data).length == 0) {
                    resolver.resolve();
                }
                else {
                    resolver.reject('SMP message not empty')
                    console.error(message.data);
                }

            }
        });

        let setting = handlers.toSetting(value);
        let raw = handlers.encoder(setting);        
        console.log(`writing: ${key}: ${value} (as: ${raw})`);

        this.transport.cmdConfigWrite(key, raw)
            .catch((err) => {
                this.smpMessageHandlers = this.smpMessageHandlers.filter((h) => h._uuid != uuid);
                resolver.reject();
                console.error(err);
            });

        return resolver.promise;
    }

    async readImageState(): Promise<SMPImageStateResponse> {
        let resolver = Promise.withResolvers();
        let uuid = crypto.randomUUID();

        this.smpMessageHandlers.push({
            _uuid: uuid,
            group: SMP.MGMT_GROUP_ID_IMAGE,
            id: SMP.IMG_MGMT_ID_STATE,
            handler: (message: SMPMessage) => {
                if(!message.data) {
                    resolver.reject();
                }
                let image_state = { images: [] };
                Object.assign(image_state, message.data);
                console.log(image_state);
                resolver.resolve(image_state);
            }
        });

        this.transport.cmdImageState()
            .catch((err) => {
                this.smpMessageHandlers = this.smpMessageHandlers.filter((h) => h._uuid != uuid);
                resolver.reject();
                console.error(err);
            });

        this.images = (await resolver.promise).images;
    };

    // _readConfigPromise = null;
    async readConfig(): Promise<void> {
        if (!this.transport || this.busy) return;
        this.busy = true;

        try {
            // const remote = await this.transport.readConfig();

            let sensorId: number = await this.readSettingsValueByKey('dev/id');
            let timeout: number = await this.readSettingsValueByKey('dev/bt_timeout');
            let hardware: SensorConfigData.SensorHardwareVariant = await this.readSettingsValueByKey('dev/spi_polarity');

            let role: SensorConfigData.TPMSRole = await this.readSettingsValueByKey('tpms/role');

            let compensation: number = await this.readSettingsValueByKey('tpms/ambcomp');

            let alarmRangeLow: number = await this.readSettingsValueByKey('tpms/alarm/low');
            let alarmRangeHigh: number = await this.readSettingsValueByKey('tpms/alarm/high');

            // TODO: use both in settings UI element, not drop one here
            let protocolType: SensorConfigData.TPMSProtocolVariant = await this.readSettingsValueByKey('tpms/type');
            let protocolPadding: SensorConfigData.TPMSProtocolVariant = await this.readSettingsValueByKey('tpms/padding');
            let protocol: SensorConfigData = protocolType;

            const remoteConfig: SensorConfigData = {
                sensorId,
                timeout,
                hardware,
                role,
                compensation,
                alarmRange: [
                    alarmRangeLow == 0xffff ? 0 : alarmRangeLow,
                    alarmRangeHigh == 0xffff ? 0 : alarmRangeHigh
                ],
                protocol
            };
            this.config = structuredClone(remoteConfig);
            this.lastSynced = structuredClone(remoteConfig);
        } catch (err) {
            console.error('reading settings failed');
            console.error(err);
        } finally {
            this.busy = false;
        }
    }

    async writeConfig(): Promise<void> {
        // performs internally:
        // - write
        // - commit
        // - save
        // - read

        if (!this.transport || this.busy || this.config === undefined) return;
        this.busy = true;

        try {
            await this._writeConfig();
            await this._commitConfig();
            await this._saveConfig();
        } catch (err) {
            console.error('writing settings failed');
            console.error(err);
        } finally {
            this.busy = false;
        }

        await this.readConfig();
    }

    async _writeConfig(): Promise<void> {
        if (!this.transport || this.config === undefined) return;

        try {
            const snapshot = structuredClone($state.snapshot(this.config));


            await this.writeSettingsValueByKey('dev/id', snapshot.sensorId);
            await this.writeSettingsValueByKey('dev/bt_timeout', snapshot.timeout);
            await this.writeSettingsValueByKey('dev/spi_polarity', snapshot.hardware);

            await this.writeSettingsValueByKey('tpms/role', snapshot.role);

            await this.writeSettingsValueByKey('tpms/ambcomp', snapshot.compensation);

            let alarmRangeLow = snapshot.alarmRange[0];
            let alarmRangeHigh = snapshot.alarmRange[1];
            if (alarmRangeLow == alarmRangeHigh) {
                alarmRangeLow = 0xffff;
                alarmRangeHigh = 0xffff;
            }
            await this.writeSettingsValueByKey('tpms/alarm/low', alarmRangeLow);
            await this.writeSettingsValueByKey('tpms/alarm/high', alarmRangeHigh);

            await this.writeSettingsValueByKey('tpms/type', snapshot.protocol);
            await this.writeSettingsValueByKey('tpms/padding', snapshot.protocol);

            this.lastSynced = structuredClone(snapshot);
        } catch (err) {
            console.error('writing settings failed');
            console.error(err);
        }
    }

    _commitConfig(): Promise<void> {
        let resolver = Promise.withResolvers<void>();

        if (!this.transport) {
            resolver.reject();
            return resolver.promise;
        };
        this.busy = true;

        let uuid = crypto.randomUUID();

        this.smpMessageHandlers.push({
            _uuid: uuid,
            group: SMP.MGMT_GROUP_ID_CONFIG,
            id: SMP.CONFIG_MGMT_ID_COMMIT,
            handler: (message: SMPMessage) => {
                if (Object.keys(message.data).length == 0) {
                    resolver.resolve();
                }
                else {
                    resolver.reject('SMP message not empty: ' + message.data);
                }

            }
        });

        this.transport.cmdConfigCommit()
            .catch((err) => {
                this.smpMessageHandlers = this.smpMessageHandlers.filter((h) => h._uuid != uuid);
                resolver.reject();
                console.error(err);
            });

        return resolver.promise;
    }

    _saveConfig(): Promise<void> {
        let resolver = Promise.withResolvers<void>();

        if (!this.transport) {
            resolver.reject();
            return resolver.promise;
        };
        this.busy = true;

        let uuid = crypto.randomUUID();

        this.smpMessageHandlers.push({
            _uuid: uuid,
            group: SMP.MGMT_GROUP_ID_CONFIG,
            id: SMP.CONFIG_MGMT_ID_LOAD_SAVE,
            handler: (message: SMPMessage) => {
                if (Object.keys(message.data).length == 0) {
                    resolver.resolve();
                }
                else {
                    resolver.reject('SMP message not empty: ' + message.data);
                }

            }
        });

        this.transport.cmdConfigSave()
            .catch((err) => {
                this.smpMessageHandlers = this.smpMessageHandlers.filter((h) => h._uuid != uuid);
                resolver.reject();
                console.error(err);
            });

        return resolver.promise;
    }
}

export const sensor = new Sensor(new webBluetoothTransport());