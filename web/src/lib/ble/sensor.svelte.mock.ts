// requires relative imports for mocking
import { Sensor } from './sensor.svelte';
import { mockTransport } from './mockTransport';

export * from './sensor.svelte';
export const sensor = new Sensor(new mockTransport());

export async function applyMockSensorState(mode: 'disconnected' | 'connected-config'): Promise<void> {
  await sensor.disconnect();

  if (mode === 'connected-config') {
    await sensor.connect();
    await sensor.readConfig();
  }
}