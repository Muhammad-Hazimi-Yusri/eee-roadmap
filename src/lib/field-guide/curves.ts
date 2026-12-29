// src/lib/field-guide/curves.ts
// Requirement curves and small formulas behind the field-guide charts.
// Every number here was read from the clause named next to it and compared
// with the code's own figure by a second reader (2026-12-24). Shapes are built from the code's own parameters rather than
// hand-traced, so a table change is a one-line edit.

export type Jurisdiction = 'GB' | 'IE' | 'NI' | 'RfG';

export interface Pt { t: number; u: number }

// ─── Fault ride-through ─────────────────────────────────────────────────────

/** The eight parameters of RfG Figure 3 (Tables 3.1/3.2, 7.1/7.2), in pu and seconds. */
export interface RfgFrtParams {
  Uret: number; tclear: number;
  Uclear: number;
  trec1: number; Urec1: number;
  trec2: number;
  Urec2: number; trec3: number;
}

/**
 * Lower-limit voltage-against-time polyline for RfG Figure 3.
 * Shape (checked against the figure): hold Uret to tclear, step to Uclear,
 * ramp to Urec1 at trec1, hold to trec2, ramp to Urec2 at trec3, then hold.
 * Equal time stamps produce vertical segments, which is how the PPM tables
 * collapse the middle of the curve.
 */
export function rfgProfile(p: RfgFrtParams, tEnd = 3.5): Pt[] {
  return [
    { t: 0, u: p.Uret },
    { t: p.tclear, u: p.Uret },
    { t: p.tclear, u: p.Uclear },
    { t: p.trec1, u: p.Urec1 },
    { t: p.trec2, u: p.Urec1 },
    { t: p.trec3, u: p.Urec2 },
    { t: Math.max(tEnd, p.trec3), u: p.Urec2 },
  ];
}

/**
 * Value of a lower-limit polyline at time t. Where segments meet (including
 * a vertical step) the highest value applies, so a voltage sitting exactly
 * on a step edge is judged against the stricter side.
 */
export function limitAt(points: Pt[], t: number): number {
  if (t < points[0].t) return points[0].u;
  if (t > points[points.length - 1].t) return points[points.length - 1].u;
  let best = -Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (t < a.t || t > b.t) continue;
    const v = b.t === a.t
      ? Math.max(a.u, b.u)
      : a.u + (b.u - a.u) * ((t - a.t) / (b.t - a.t));
    best = Math.max(best, v);
  }
  return best;
}

export interface FrtCurve {
  id: string;
  jurisdiction: Jurisdiction;
  plant: 'Synchronous' | 'PPM' | 'Synchronous condenser';
  label: string;
  /** Where the code says the voltage is measured. */
  measuredAt: string;
  clause: string;   // standards ref, e.g. grid-code/ECC.6.3.15
  pin: string;      // the table or figure inside that clause
  points: Pt[];
}

const GB_TABLES: Record<string, RfgFrtParams> = {
  // ECC.6.3.15.2 – .6 (Issue 6 Rev 47), for faults up to 140 ms
  syncB:      { Uret: 0.3,  tclear: 0.14, Uclear: 0.7,  trec1: 0.14, Urec1: 0.7,  trec2: 0.45, Urec2: 0.9,  trec3: 1.5 },
  syncCDlt110:{ Uret: 0.1,  tclear: 0.14, Uclear: 0.7,  trec1: 0.14, Urec1: 0.7,  trec2: 0.45, Urec2: 0.9,  trec3: 1.5 },
  syncD110:   { Uret: 0,    tclear: 0.14, Uclear: 0.25, trec1: 0.25, Urec1: 0.5,  trec2: 0.45, Urec2: 0.9,  trec3: 1.5 },
  ppmLt110:   { Uret: 0.1,  tclear: 0.14, Uclear: 0.1,  trec1: 0.14, Urec1: 0.1,  trec2: 0.14, Urec2: 0.85, trec3: 2.2 },
  ppmD110:    { Uret: 0,    tclear: 0.14, Uclear: 0,    trec1: 0.14, Urec1: 0,    trec2: 0.14, Urec2: 0.85, trec3: 2.2 },
};

/** Lower-limit curve helper for the simple "hold then ramp" shapes in the IE/NI codes. */
function holdThenRamp(u0: number, tHold: number, u1: number, tEnd: number, tMax = 3.5): Pt[] {
  return [
    { t: 0, u: u0 }, { t: tHold, u: u0 }, { t: tEnd, u: u1 }, { t: Math.max(tMax, tEnd), u: u1 },
  ];
}

/** EirGrid SCU1.4.1(g) and CC.7.3.1.1(y), and SONI CC.S4.1.8.1, share this stepped profile. */
const SCU_STEPS: Pt[] = [
  { t: 0, u: 0 }, { t: 0.15, u: 0 }, { t: 0.15, u: 0.5 },
  { t: 0.45, u: 0.5 }, { t: 0.45, u: 0.9 }, { t: 3.5, u: 0.9 },
];

export const FRT_CURVES: FrtCurve[] = [
  {
    id: 'gb-ppm-lt110', jurisdiction: 'GB', plant: 'PPM',
    label: 'GB PPM, Type B/C/D below 110 kV',
    measuredAt: 'Grid Entry Point / User System Entry Point',
    clause: 'grid-code/ECC.6.3.15', pin: 'Table ECC.6.3.15.5 (faults up to 140 ms)',
    points: rfgProfile(GB_TABLES.ppmLt110),
  },
  {
    id: 'gb-ppm-d110', jurisdiction: 'GB', plant: 'PPM',
    label: 'GB PPM, Type D at 110 kV+',
    measuredAt: 'Grid Entry Point / User System Entry Point',
    clause: 'grid-code/ECC.6.3.15', pin: 'Table ECC.6.3.15.6 (faults up to 140 ms)',
    points: rfgProfile(GB_TABLES.ppmD110),
  },
  {
    id: 'gb-sync-b', jurisdiction: 'GB', plant: 'Synchronous',
    label: 'GB synchronous, Type B',
    measuredAt: 'Grid Entry Point / User System Entry Point',
    clause: 'grid-code/ECC.6.3.15', pin: 'Table ECC.6.3.15.2 (faults up to 140 ms)',
    points: rfgProfile(GB_TABLES.syncB),
  },
  {
    id: 'gb-sync-cd-lt110', jurisdiction: 'GB', plant: 'Synchronous',
    label: 'GB synchronous, Type C/D below 110 kV',
    measuredAt: 'Grid Entry Point / User System Entry Point',
    clause: 'grid-code/ECC.6.3.15', pin: 'Table ECC.6.3.15.3 (faults up to 140 ms)',
    points: rfgProfile(GB_TABLES.syncCDlt110),
  },
  {
    id: 'gb-sync-d110', jurisdiction: 'GB', plant: 'Synchronous',
    label: 'GB synchronous, Type D at 110 kV+',
    measuredAt: 'Grid Entry Point / User System Entry Point',
    clause: 'grid-code/ECC.6.3.15', pin: 'Table ECC.6.3.15.4 (faults up to 140 ms)',
    points: rfgProfile(GB_TABLES.syncD110),
  },
  {
    id: 'ie-ppm-rfg', jurisdiction: 'IE', plant: 'PPM',
    label: 'IE PPM, RfG',
    measuredAt: 'Connection Point',
    clause: 'eirgrid-grid-code/PPM1.4.2', pin: 'PPM1.4.2(f), Figure PPM1.4.2',
    points: holdThenRamp(0, 0.15, 0.85, 2.9),
  },
  {
    id: 'ie-ppm-nonrfg', jurisdiction: 'IE', plant: 'PPM',
    label: 'IE PPM, Non-RfG (incl. batteries)',
    measuredAt: 'HV terminals of the grid-connected transformer',
    clause: 'eirgrid-grid-code/PPM1.4.1', pin: 'Figure PPM1.4.1',
    points: holdThenRamp(0.15, 0.625, 0.9, 3.0),
  },
  {
    id: 'ni-ppm-rfg', jurisdiction: 'NI', plant: 'PPM',
    label: 'NI PPM, RfG, transmission-connected',
    measuredAt: 'Connection Point',
    clause: 'soni-grid-code/CC.S2.1.4', pin: 'CC.S2.1.4 profile',
    points: holdThenRamp(0, 0.15, 0.85, 2.9),
  },
  {
    id: 'ni-ppm-rfg-dist', jurisdiction: 'NI', plant: 'PPM',
    label: 'NI PPM, RfG, distribution-connected (5 MW+)',
    measuredAt: 'Connection Point',
    clause: 'soni-grid-code/CC.S2.2.3.4', pin: 'CC.S2.2.3.4 profile',
    points: holdThenRamp(0.15, 0.25, 0.85, 2.9),
  },
  {
    id: 'ni-ppm-nonrfg', jurisdiction: 'NI', plant: 'PPM',
    label: 'NI PPM, Non-RfG (incl. batteries)',
    measuredAt: 'PPM Connection Point',
    clause: 'soni-grid-code/CC.S2.1.3.9', pin: 'CC.S2.1.3.9(a)',
    points: holdThenRamp(0.15, 0.625, 0.9, 3.0),
  },
  {
    id: 'ie-sync-rfg', jurisdiction: 'IE', plant: 'Synchronous',
    label: 'IE synchronous, RfG',
    measuredAt: 'Connection Point',
    clause: 'eirgrid-grid-code/CC.7.3.1.1', pin: 'CC.7.3.1.1(y) figure',
    points: SCU_STEPS,
  },
  {
    id: 'ie-scu', jurisdiction: 'IE', plant: 'Synchronous condenser',
    label: 'IE synchronous condenser',
    measuredAt: 'Connection Point',
    clause: 'eirgrid-grid-code/SCU1.4.1', pin: 'Figure SCU1.4.1',
    points: SCU_STEPS,
  },
  {
    id: 'ni-scu', jurisdiction: 'NI', plant: 'Synchronous condenser',
    label: 'NI synchronous condenser',
    measuredAt: 'Connection Point',
    clause: 'soni-grid-code/CC.S4.1.8.1', pin: 'CC.S4.1.8.1 profile',
    points: SCU_STEPS,
  },
];

/** A simple dip shape for "would this fault have to be ridden through?" checks. */
export interface Dip {
  retained: number;   // pu during the fault
  duration: number;   // s, fault clearance time
  recovery: number;   // s to ramp from `retained` back to `final` after clearance
  final: number;      // pu after recovery
}

export function dipVoltageAt(d: Dip, t: number): number {
  if (t < 0) return 1;
  if (t <= d.duration) return d.retained;
  if (d.recovery <= 0 || t >= d.duration + d.recovery) return d.final;
  return d.retained + (d.final - d.retained) * ((t - d.duration) / d.recovery);
}

/** The limit just before and just after time t. They differ only at a vertical step. */
function limitSides(points: Pt[], t: number): [number, number] {
  const atT = points.filter(p => p.t === t);
  if (atT.length < 2) return [limitAt(points, t), limitAt(points, t)];
  return [atT[0].u, atT[atT.length - 1].u];
}

/** The dip just before and just after time t: it may recover in one jump at clearance. */
function dipSides(d: Dip, t: number): [number, number] {
  const u = dipVoltageAt(d, t);
  return t === d.duration && d.recovery <= 0 ? [u, d.final] : [u, u];
}

/**
 * True when the dip never goes below the curve, i.e. the code requires the
 * plant to stay connected. Checked at every 1 ms, at each curve breakpoint and at
 * clearance, on both sides of a step. A fault that clears exactly when the
 * curve steps up is the design case, so it must be ridden through.
 */
export function mustRideThrough(curve: Pt[], d: Dip, tEnd = 3.5): boolean {
  const times = new Set<number>([d.duration]);
  for (let t = 0; t <= tEnd + 1e-9; t += 0.001) times.add(Math.round(t * 1000) / 1000);
  for (const p of curve) if (p.t <= tEnd) times.add(p.t);
  for (const t of times) {
    const [limitBefore, limitAfter] = limitSides(curve, t);
    const [dipBefore, dipAfter] = dipSides(d, t);
    if (dipBefore < limitBefore - 1e-9 || dipAfter < limitAfter - 1e-9) return false;
  }
  return true;
}

/**
 * GB's second test, for balanced Supergrid dips longer than 140 ms. These lines
 * plot RETAINED voltage against DURATION, not voltage against time: each point (t, u) is a
 * whole dip that sits at u for t seconds. The plant must ride through any dip
 * whose point is on or above the line.
 */
export interface DurationCurve {
  id: string;
  jurisdiction: Jurisdiction;
  label: string;
  measuredAt: string;
  clause: string;
  pin: string;
  points: Pt[];
}

export const GB_LONG_DIP_CURVES: DurationCurve[] = [
  {
    id: 'gb-long-ppm', jurisdiction: 'GB', label: 'GB PPM, Type C/D, long dips',
    measuredAt: 'Supergrid voltage on the transmission system',
    clause: 'grid-code/ECC.6.3.15.9', pin: 'Figure ECC.6.3.15.9(b)',
    points: [{ t: 0.14, u: 0.15 }, { t: 1.2, u: 0.8 }, { t: 2.5, u: 0.8 }, { t: 2.5, u: 0.85 }, { t: 180, u: 0.85 }, { t: 180, u: 0.9 }],
  },
  {
    id: 'gb-long-sync', jurisdiction: 'GB', label: 'GB synchronous, Type C/D, long dips',
    measuredAt: 'Supergrid voltage on the transmission system',
    clause: 'grid-code/ECC.6.3.15.9', pin: 'Figure ECC.6.3.15.9(a)',
    points: [{ t: 0.14, u: 0.33 }, { t: 1.088, u: 0.85 }, { t: 180, u: 0.85 }, { t: 180, u: 0.9 }],
  },
];

/**
 * Judge a dip by its retained voltage and duration only. Returns null for dips of 140 ms
 * or less, which the voltage-against-time curves cover instead. At a step the
 * lower value applies: the figure gives 80% for 2.5 s as a dip to ride through.
 */
export function mustRideLongDip(curve: DurationCurve, retained: number, duration: number): boolean | null {
  const p = curve.points;
  if (duration <= p[0].t) return null;
  let limit = p[p.length - 1].u;
  for (let i = 0; i < p.length - 1; i++) {
    if (duration >= p[i].t && duration <= p[i + 1].t && p[i + 1].t > p[i].t) {
      limit = p[i].u + (p[i + 1].u - p[i].u) * ((duration - p[i].t) / (p[i + 1].t - p[i].t));
      break;
    }
  }
  // The figures give levels in whole percent, and NESO's own study cases
  // (ECP.A.3.5.1) sit up to 0.2% under a line drawn through those points.
  return retained >= limit - 0.005;
}

// ─── Frequency response ─────────────────────────────────────────────────────

/**
 * Active-power change per unit of the droop base for a frequency change.
 * Droop s = (Δf/f0) / (ΔP/Pbase), so ΔP/Pbase = (Δf/f0) / s.
 * A 10% droop gives 2% per 0.1 Hz; 4% gives 5% per 0.1 Hz.
 */
export function droopResponse(deltaHz: number, droopPct: number, f0 = 50): number {
  return (deltaHz / f0) / (droopPct / 100);
}

export interface LfsmSetting {
  id: string;
  jurisdiction: Jurisdiction;
  mode: 'LFSM-O' | 'LFSM-U';
  thresholdHz: number;
  droopPct: number;          // default or fixed value
  droopRange?: [number, number];
  clause: string;
  pin: string;
}

export const LFSM_SETTINGS: LfsmSetting[] = [
  { id: 'gb-lfsm-o', jurisdiction: 'GB', mode: 'LFSM-O', thresholdHz: 50.4, droopPct: 10, droopRange: [2, 10],
    clause: 'grid-code/ECC.6.3.7.1', pin: 'ECC.6.3.7.1 (50.5 Hz if already in FSM)' },
  { id: 'gb-lfsm-u', jurisdiction: 'GB', mode: 'LFSM-U', thresholdHz: 49.5, droopPct: 10, droopRange: [2, 10],
    clause: 'grid-code/ECC.6.3.7.2', pin: 'ECC.6.3.7.2 (Type C/D; importing storage differs)' },
  { id: 'ie-lfsm-o', jurisdiction: 'IE', mode: 'LFSM-O', thresholdHz: 50.2, droopPct: 4, droopRange: [2, 12],
    clause: 'eirgrid-grid-code/PPM1.5.3.11', pin: 'PPM1.5.3.11 (RfG PPMs)' },
  { id: 'ie-lfsm-u', jurisdiction: 'IE', mode: 'LFSM-U', thresholdHz: 49.5, droopPct: 4, droopRange: [2, 12],
    clause: 'eirgrid-grid-code/PPM1.5.3.12', pin: 'PPM1.5.3.12 (RfG PPMs)' },
  { id: 'ni-lfsm-o', jurisdiction: 'NI', mode: 'LFSM-O', thresholdHz: 50.2, droopPct: 4, droopRange: [2, 12],
    clause: 'soni-grid-code/CC8.8.7', pin: 'CC8.8.7.1 (RfG plant)' },
  { id: 'ni-lfsm-u', jurisdiction: 'NI', mode: 'LFSM-U', thresholdHz: 49.5, droopPct: 4, droopRange: [2, 12],
    clause: 'soni-grid-code/CC8.8.7', pin: 'CC8.8.7.2 (RfG plant)' },
];

/** LFSM active-power change (fraction of the droop base); negative = reduce output. */
export function lfsmResponse(f: number, s: LfsmSetting, droopPct = s.droopPct, f0 = 50): number {
  if (s.mode === 'LFSM-O') return f > s.thresholdHz ? -droopResponse(f - s.thresholdHz, droopPct, f0) : 0;
  return f < s.thresholdHz ? droopResponse(s.thresholdHz - f, droopPct, f0) : 0;
}

/**
 * FSM active-power change with a symmetric deadband.
 * measureFrom 'edge':    Δf counted from the deadband edge (output is continuous).
 * measureFrom 'nominal': Δf counted from 50 Hz once outside the deadband, as the
 *                        note on EirGrid's Resource Following Mode curve
 *                        requires. The output jumps by db/(f0·s) at the edge.
 * LFSM is different: its figures start the ramp from zero at the threshold.
 */
export function fsmResponse(
  f: number, droopPct: number, deadbandHz: number,
  measureFrom: 'edge' | 'nominal', f0 = 50,
): number {
  const dev = f - f0;
  if (Math.abs(dev) <= deadbandHz) return 0;
  const counted = measureFrom === 'edge' ? dev - Math.sign(dev) * deadbandHz : dev;
  return -droopResponse(counted, droopPct, f0);
}

// ─── Inertia and RoCoF ──────────────────────────────────────────────────────

/** Stored kinetic energy E = H·S (MW·s) for inertia constant H (s) on rating S (MVA). */
export function storedEnergy(H: number, S: number): number {
  return H * S;
}

/**
 * Initial RoCoF (Hz/s) after losing ΔP MW from a system storing Ek MW·s,
 * before any response acts: df/dt = ΔP · f0 / (2 · Ek). Aggregate swing
 * equation on the centre of inertia; ignores load damping and network spread.
 */
export function initialRocof(lossMW: number, EkMWs: number, f0 = 50): number {
  return (lossMW * f0) / (2 * EkMWs);
}

/** Inertia (MW·s) needed to keep the initial RoCoF at or below `limitHzPerS` for a loss. */
export function inertiaForRocof(lossMW: number, limitHzPerS: number, f0 = 50): number {
  return (lossMW * f0) / (2 * limitHzPerS);
}

// ─── Voltage control ────────────────────────────────────────────────────────

/** What the slope percentage spans: GB counts zero to Qmax, EirGrid the full swing between limits. */
export type SlopeBasis = 'zero-to-max' | 'full-swing';

/**
 * Steady-state reactive output (fraction of Qmax, + = export/lagging) of a
 * slope-controlled voltage controller, clipped to [-qMinFrac, +1].
 *   'zero-to-max' (GB):       voltage moves s% while Q goes from 0 to Qmax.
 *   'full-swing' (EirGrid):   voltage moves s% while Q goes from +Qmax to −Qmax,
 *                             so the same s% is twice as stiff.
 */
export function slopeQ(
  vPu: number, vSetPu: number, slopePct: number, qMinFrac = 1, basis: SlopeBasis = 'zero-to-max',
): number {
  const q = ((vSetPu - vPu) / (slopePct / 100)) * (basis === 'full-swing' ? 2 : 1);
  return Math.max(-qMinFrac, Math.min(1, q));
}

/** Q/P at a given power factor (≈0.329 at 0.95). */
export function qOverPAtPf(pf: number): number {
  return Math.tan(Math.acos(pf));
}

/**
 * Reactive range a power park module must be able to give at a share `p` of its capacity,
 * as Q/Pmax each way. Null where the code requires no stated range: below 12% in Ireland and
 * NI (a narrower box with no printed value; batteries keep the full range) and below 20% in GB
 * (stay inside ±0.05, or keep controlling voltage with what is available).
 * GB is Type C and D: Figure ECC.6.3.2.4(c), and G99 Figure 13.15. `fullLead` is the option
 * the GB operators have to ask for the whole leading range down to 20%.
 */
export function reactiveRange(rule: 'GB' | 'IE', p: number, fullLead = false): { lead: number; lag: number } | null {
  const Q = 0.33;
  if (rule === 'IE') return p >= 0.12 ? { lead: Q, lag: Q } : null;
  if (p < 0.2) return null;
  const lead = p >= 0.5 || fullLead ? Q : 0.12 + ((p - 0.2) / 0.3) * (Q - 0.12);
  return { lead, lag: Q };
}
