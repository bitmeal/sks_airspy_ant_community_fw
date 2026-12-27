// requires relative imports for mocking
import { Sensor } from './sensor.svelte';
import { mockTransport } from './mockTransport';

export * from './sensor.svelte';
export const sensor = new Sensor(new mockTransport());

export async function seedMockSensorState(mode: 'disconnected' | 'connected-config'): Promise<void> {
  sensor.disconnect();

  if (mode === 'connected-config') {
    let connect_timeout = sensor.transport._connect_timeout;
    sensor.transport._connect_timeout = 0;
    await sensor.connect();
    await sensor.readConfig();
    sensor.transport._connect_timeout = connect_timeout;
  }
}