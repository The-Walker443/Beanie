import type { DeviceInfo } from '../api/settings';
import { ScaleSearchFlow, type ScaleSearchHost } from '../controllers/forkScaleSearchFlow';
import {
  nextScaleSearchPhase,
  scaleSearchBlockedByMachineSleep,
  scaleSearchPresentation,
  type ScaleSearchPhase
} from '../domain/forkScaleSearch';
import { TopbarProjector, type TopbarPresentationInput } from '../render/topbarPresentation';

await run('each search phase has its own stat text; idle keeps upstream\'s Connect', async () => {
  equal(scaleSearchPresentation('searching')?.text, 'Searching…');
  equal(scaleSearchPresentation('searching')?.className, 'stat-searching');
  equal(scaleSearchPresentation('not-found')?.text, 'Not found');
  equal(scaleSearchPresentation('not-found')?.className, 'stat-warn');
  equal(scaleSearchPresentation('asleep')?.text, 'Wake first');
  equal(scaleSearchPresentation('failed')?.text, 'Retry');
  equal(scaleSearchPresentation('idle'), null);
  equal(scaleSearchPresentation(undefined), null);
});

await run('a sleeping machine blocks the search only in Decaid\'s disconnect mode', async () => {
  equal(scaleSearchBlockedByMachineSleep('sleeping', 'disconnect'), true);
  equal(scaleSearchBlockedByMachineSleep('sleeping', null), true);
  equal(scaleSearchBlockedByMachineSleep('sleeping', 'disabled'), false);
  equal(scaleSearchBlockedByMachineSleep('sleeping', 'displayOff'), false);
  equal(scaleSearchBlockedByMachineSleep('idle', 'disconnect'), false);
  equal(scaleSearchBlockedByMachineSleep(null, 'disconnect'), false);
});

await run('a connected scale or a woken machine clears a shown result, not a running search', async () => {
  equal(nextScaleSearchPhase('not-found', true, 'idle'), 'idle');
  equal(nextScaleSearchPhase('failed', true, 'idle'), 'idle');
  equal(nextScaleSearchPhase('not-found', false, 'idle'), 'not-found');
  equal(nextScaleSearchPhase('asleep', false, 'idle'), 'idle');
  equal(nextScaleSearchPhase('asleep', false, 'sleeping'), 'asleep');
  equal(nextScaleSearchPhase('asleep', false, null), 'asleep');
  equal(nextScaleSearchPhase('searching', true, 'idle'), 'searching');
  equal(nextScaleSearchPhase('idle', false, 'sleeping'), 'idle');
});

interface FakeHost extends ScaleSearchHost {
  current: ScaleSearchPhase;
  statuses: string[];
  tares: number;
  searches: number;
  connected: boolean;
  isDemo: boolean;
  machine: string | null;
  powerMode: string | null;
  result: readonly DeviceInfo[] | null;
  release: (() => void) | null;
  hold: boolean;
}

function fakeHost(overrides: Partial<FakeHost> = {}): FakeHost {
  const host: FakeHost = {
    current: 'idle',
    statuses: [],
    tares: 0,
    searches: 0,
    connected: false,
    isDemo: false,
    machine: 'idle',
    powerMode: 'disconnect',
    result: [],
    release: null,
    hold: false,
    demo: () => host.isDemo,
    scaleConnected: () => host.connected,
    machineState: () => host.machine,
    scalePowerMode: () => host.powerMode,
    phase: () => host.current,
    setPhase: (phase, status) => {
      host.current = phase;
      host.statuses.push(status);
    },
    tare: async () => {
      host.tares += 1;
    },
    connectPreferred: async () => {
      host.searches += 1;
      if (host.hold) await new Promise<void>((resolve) => { host.release = resolve; });
      return host.result;
    },
    ...overrides
  };
  return host;
}

const scale = (state: DeviceInfo['state']): DeviceInfo => ({ id: 'FE:C5', name: 'Bookoo Mini Scale', state, type: 'scale' });

await run('a connected scale is tared, not searched', async () => {
  const host = fakeHost({ connected: true });
  await new ScaleSearchFlow(host).tap();
  equal(host.tares, 1);
  equal(host.searches, 0);
});

await run('a search shows Searching… and ends connected, not found, or failed', async () => {
  const connected = fakeHost({ result: [scale('connected')], hold: true });
  const flow = new ScaleSearchFlow(connected);
  const tap = flow.tap();
  equal(connected.current, 'searching');
  equal(connected.statuses.at(-1), 'Searching for the scale…');
  connected.release?.();
  await tap;
  equal(connected.current, 'idle');
  equal(connected.statuses.at(-1), 'Scale connected');

  const missing = fakeHost({ result: [scale('disconnected')] });
  await new ScaleSearchFlow(missing).tap();
  equal(missing.current, 'not-found');
  equal(missing.statuses.at(-1), 'Scale not found — is it switched on?');

  const failed = fakeHost({ result: null });
  await new ScaleSearchFlow(failed).tap();
  equal(failed.current, 'failed');
});

await run('frames that connect the scale during the search count as connected', async () => {
  const host = fakeHost({ result: [], hold: true });
  const tap = new ScaleSearchFlow(host).tap();
  host.connected = true;
  host.release?.();
  await tap;
  equal(host.current, 'idle');
  equal(host.statuses.at(-1), 'Scale connected');
});

await run('taps while a search runs are ignored instead of restarting the scan', async () => {
  const host = fakeHost({ result: [scale('connected')], hold: true });
  const flow = new ScaleSearchFlow(host);
  const first = flow.tap();
  await flow.tap();
  await flow.tap();
  equal(host.searches, 1);
  host.release?.();
  await first;
  equal(host.searches, 1);
});

await run('a sleeping machine in disconnect mode says Wake first without scanning', async () => {
  const host = fakeHost({ machine: 'sleeping', powerMode: null });
  await new ScaleSearchFlow(host).tap();
  equal(host.searches, 0);
  equal(host.current, 'asleep');
  equal(host.statuses.at(-1), 'Machine asleep — the scale connects once it is awake');

  const disabled = fakeHost({ machine: 'sleeping', powerMode: 'disabled', result: [scale('connected')] });
  await new ScaleSearchFlow(disabled).tap();
  equal(disabled.searches, 1);
});

await run('demo mode does not search', async () => {
  const host = fakeHost({ isDemo: true });
  await new ScaleSearchFlow(host).tap();
  equal(host.searches, 0);
  equal(host.current, 'idle');
});

await run('the topbar stat shows the search while no scale is connected', async () => {
  const base: TopbarPresentationInput = {
    status: { label: 'Ready' },
    groupTemperatureC: 93,
    steamTemperatureC: 140,
    waterLevelMm: 40,
    scale: null
  };
  const searching = new TopbarProjector().project({ ...base, scaleSearch: 'searching' });
  equal(searching.scale.text, 'Searching…');
  includes(searching.scale.className, 'stat-searching');
  includes(searching.scale.title, 'Searching for your scale');

  const idle = new TopbarProjector().project({ ...base, scaleSearch: 'idle' });
  equal(idle.scale.text, 'Connect');

  const connected = new TopbarProjector().project({
    ...base,
    scale: { weight: 12.34, status: 'connected' },
    scaleSearch: 'not-found'
  });
  equal(connected.scale.text, '12.3 g');
  equal(connected.scale.className.includes('stat-warn'), false);
});

async function run(name: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    throw error;
  }
}

function equal<T>(actual: T, expected: T): void {
  if (actual !== expected) throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
}

function includes(text: string, expected: string): void {
  if (!text.includes(expected)) throw new Error(`Expected ${JSON.stringify(text)} to include ${expected}`);
}
