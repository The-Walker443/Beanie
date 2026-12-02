// Fork customization A4 (FORK.md): tapping the topbar scale stat. A connected
// scale is tared as before. Otherwise Decaid's scan-and-connect runs right away
// — without loading the whole settings bundle first — and stops as soon as the
// preferred scale shows up (connectPreferredScaleEarly, api/gateway.ts). The
// stat shows the search and its outcome; repeated taps while it runs are
// ignored instead of restarting the scan.

import type { DeviceInfo } from '../api/settings';
import { scaleSearchBlockedByMachineSleep, type ScaleSearchPhase } from '../domain/forkScaleSearch';

export interface ScaleSearchHost {
  demo(): boolean;
  scaleConnected(): boolean;
  machineState(): string | null;
  /** Decaid's scale power mode from the loaded settings bundle, or null when not loaded. */
  scalePowerMode(): string | null;
  phase(): ScaleSearchPhase;
  setPhase(phase: ScaleSearchPhase, status: string): void;
  tare(): Promise<void>;
  /** Decaid's scan-and-connect for the preferred devices: the device list afterwards, or null on failure. */
  connectPreferred(): Promise<readonly DeviceInfo[] | null>;
}

export class ScaleSearchFlow {
  constructor(private readonly host: ScaleSearchHost) {}

  async tap(): Promise<void> {
    if (this.host.scaleConnected()) {
      await this.host.tare();
      return;
    }
    if (this.host.phase() === 'searching') return;
    if (this.host.demo()) {
      this.host.setPhase('idle', 'Scale search is unavailable in demo mode');
      return;
    }
    if (scaleSearchBlockedByMachineSleep(this.host.machineState(), this.host.scalePowerMode())) {
      this.host.setPhase('asleep', 'Machine asleep — the scale connects once it is awake');
      return;
    }

    this.host.setPhase('searching', 'Searching for the scale…');
    const devices = await this.host.connectPreferred();
    if (this.host.phase() !== 'searching') return;
    const connected = this.host.scaleConnected() ||
      (devices?.some((device) => device.type === 'scale' && device.state === 'connected') ?? false);
    if (connected) {
      this.host.setPhase('idle', 'Scale connected');
    } else if (devices == null) {
      this.host.setPhase('failed', 'Scale search failed');
    } else {
      this.host.setPhase('not-found', 'Scale not found — is it switched on?');
    }
  }
}
