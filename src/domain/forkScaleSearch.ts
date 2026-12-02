// Fork customization A4 (FORK.md): what the topbar scale stat shows while
// Beanie asks Decaid to find and connect the preferred scale.

export type ScaleSearchPhase = 'idle' | 'searching' | 'not-found' | 'asleep' | 'failed';

export interface ScaleSearchPresentation {
  text: string;
  title: string;
  /** Extra class on the stat button: 'stat-searching' pulses, 'stat-warn' is upstream's amber. */
  className: string;
}

/** The stat's text while no scale is connected; null keeps upstream's "Connect". */
export function scaleSearchPresentation(phase: ScaleSearchPhase | null | undefined): ScaleSearchPresentation | null {
  switch (phase) {
    case 'searching':
      return {
        text: 'Searching…',
        title: 'Searching for your scale — it connects as soon as it is found',
        className: 'stat-searching'
      };
    case 'not-found':
      return {
        text: 'Not found',
        title: 'Scale not found — switch it on and tap to search again',
        className: 'stat-warn'
      };
    case 'asleep':
      return {
        text: 'Wake first',
        title: 'The machine is asleep — the scale connects once it is awake',
        className: ''
      };
    case 'failed':
      return {
        text: 'Retry',
        title: 'Scale search failed — tap to try again',
        className: 'stat-warn'
      };
    default:
      return null;
  }
}

/**
 * Decaid refuses scale connects while the machine sleeps in its default
 * "disconnect" scale power mode, so searching then only costs a 15 s scan.
 * An unloaded settings bundle (null) means Decaid's default applies.
 */
export function scaleSearchBlockedByMachineSleep(
  machineState: string | null | undefined,
  scalePowerMode: string | null | undefined
): boolean {
  return machineState === 'sleeping' && (scalePowerMode ?? 'disconnect') === 'disconnect';
}

/**
 * Live state ends a shown result: a connected scale clears it, and so does a
 * machine that woke after "Wake first". A running search is left to finish.
 */
export function nextScaleSearchPhase(
  phase: ScaleSearchPhase,
  scaleConnected: boolean,
  machineState: string | null | undefined
): ScaleSearchPhase {
  if (phase === 'idle' || phase === 'searching') return phase;
  if (scaleConnected) return 'idle';
  if (phase === 'asleep' && machineState != null && machineState !== 'sleeping') return 'idle';
  return phase;
}
