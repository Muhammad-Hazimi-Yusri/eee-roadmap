// CapabilityChart.tsx — reactive capability envelopes drawn from the codes:
// park module P–Q shapes for GB (Type C/D) and for Ireland and NI, the GB voltage
// limit on that range at 33 kV and below, and the synchronous condenser U–Q boxes.
// Only corners stated in the clauses are drawn solid; anything a code leaves to
// its own figure is dashed or described.

import { useState } from 'react';
import { reactiveRange } from '../../lib/field-guide/curves';
import { Axes, ChartBox, Slider, Toggle, gridStyle, polyline, scales, useFrame, isNarrow, panelStyle, type Frame } from './chart-kit';

const PQ_BASE: Frame = { W: 640, H: 300, L: 58, R: 12, T: 18, B: 32, x0: -0.5, x1: 0.5, y0: 0, y1: 1.1 };
const VQ_BASE: Frame = { W: 640, H: 260, L: 64, R: 12, T: 14, B: 32, x0: -0.5, x1: 0.5, y0: 0.93, y1: 1.07 };
const UQ_BASE: Frame = { W: 640, H: 300, L: 64, R: 12, T: 14, B: 32, x0: -0.6, x1: 1.0, y0: 0.85, y1: 1.15 };

const SCU_BOXES = [
  { id: 'ie110', label: 'IE 110 kV', tone: 'var(--fg-ie)', q0: -0.4, q1: 0.8, u0: 0.9, u1: 1.118, ref: 'SCU1.4.6 / SCU1.4.1(f)' },
  { id: 'ie220', label: 'IE 220 kV', tone: 'var(--fg-ie)', q0: -0.4, q1: 0.8, u0: 0.9, u1: 1.114, ref: 'SCU1.4.6 / SCU1.4.1(f)' },
  { id: 'ie400', label: 'IE 400 kV', tone: 'var(--fg-ie)', q0: -0.4, q1: 0.8, u0: 0.9, u1: 1.05, ref: 'SCU1.4.6 / SCU1.4.1(f)' },
  { id: 'ni110', label: 'NI 110/275 kV', tone: 'var(--fg-ni)', q0: -0.4, q1: 0.8, u0: 0.9, u1: 1.1, ref: 'CC.S4.1.3.2 chart' },
  { id: 'ni400', label: 'NI 400 kV', tone: 'var(--fg-ni)', q0: -0.4, q1: 0.8, u0: 0.875, u1: 1.05, ref: 'CC.S4.1.3.2 chart' },
];

const note: React.CSSProperties = { fontSize: '0.68rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: '8px 0 0' };

export default function CapabilityChart({ start = 'gb' }: { start?: 'gb' | 'uq' }) {
  const [tab, setTab] = useState<string>(start);
  const [box, setBox] = useState('ie110');

  return (
    <div style={panelStyle}>
      <div style={{ marginBottom: 8 }}>
        <Toggle label="Envelope" value={tab} onChange={setTab} options={[
          { id: 'gb', label: 'GB Type C/D' },
          { id: 'ie', label: 'Ireland / NI' },
          { id: 'vq', label: 'GB voltage, to 33 kV' },
          { id: 'uq', label: 'SynCon' },
        ]} />
      </div>
      {(tab === 'gb' || tab === 'ie') && <PqChart rule={tab === 'gb' ? 'GB' : 'IE'} />}
      {tab === 'vq' && <GbVoltageChart />}
      {tab === 'uq' && (
        <>
          <UqChart selected={box} />
          <div style={{ marginTop: 8 }}>
            <Toggle label="Voltage level" value={box} onChange={setBox}
              options={SCU_BOXES.map(b => ({ id: b.id, label: b.label }))} />
          </div>
        </>
      )}
    </div>
  );
}

function PqChart({ rule }: { rule: 'GB' | 'IE' }) {
  const [size, setSize] = useState(60);
  const [out, setOut] = useState(100);
  const [PQ, frameRef] = useFrame(PQ_BASE);
  const { x, y } = scales(PQ);
  const gb = rule === 'GB';
  const tone = gb ? 'var(--fg-gb)' : 'var(--fg-ie)';
  const at = (pts: [number, number][]) => polyline(pts.map(([q, p]) => ({ x: x(q), y: y(p) })));
  const p = out / 100;
  const r = reactiveRange(rule, p);
  const mvar = (q: number) => (q * size).toFixed(1);
  const answer = r
    ? `${size} MW plant at ${(p * size).toFixed(1)} MW: ${mvar(r.lead)} MVAr absorbing to ${mvar(r.lag)} MVAr producing.`
    : gb
      ? `Below 20% output no range is required: stay inside ±${mvar(0.05)} MVAr, or keep controlling voltage with what is available.`
      : `Below 12% output, down to the start of export, wind and solar: a narrower range with no printed value, so agree it. Batteries keep ±${mvar(0.33)} MVAr.`;

  return (
    <>
      <ChartBox ref={frameRef} label={gb
        ? 'GB Type C and D park module: reactive range against active power output'
        : 'Ireland and NI park module: reactive range against active power output'}>
        <svg viewBox={`0 0 ${PQ.W} ${PQ.H}`} className="fg-svg">
          <Axes f={PQ} xTicks={gb ? [-0.33, -0.12, 0, 0.33] : [-0.33, 0, 0.33]} yTicks={gb ? [0, 0.2, 0.5, 1] : [0, 0.12, 0.5, 1]}
            xLabel="Q / Pmax  (− absorb · + produce)" yLabel={gb ? 'P / Maximum Capacity' : 'P / Registered Capacity'}
            xFmt={v => (v === 0 ? '0' : v.toFixed(2))} yFmt={v => v.toFixed(2)} />
          {gb ? (
            <>
              <path d={`${at([[-0.33, 1], [-0.33, 0.5], [-0.12, 0.2], [0.33, 0.2], [0.33, 1]])} Z`}
                fill={tone} fillOpacity={0.1} stroke={tone} strokeWidth={2.2} />
              <path d={`${at([[-0.33, 0.5], [-0.33, 0.2], [-0.12, 0.2]])} Z`}
                fill={tone} fillOpacity={0.22} stroke={tone} strokeWidth={1} strokeDasharray="5 4" />
              {!(isNarrow(PQ) && r && p < 0.45) && (
                <text x={x(-0.33) + 6} y={y(0.2) - 5} fontSize={10} fill="var(--color-text)">if asked</text>
              )}
              <path d={`${at([[-0.05, 0.2], [-0.05, 0], [0.05, 0], [0.05, 0.2]])} Z`}
                fill="var(--color-text-muted)" fillOpacity={0.15} stroke="var(--color-text-muted)" strokeDasharray="3 3" />
              <text x={x(0.05) + 6} y={y(0.09)} fontSize={10} fill="var(--color-text-muted)">{isNarrow(PQ) ? '±0.05' : 'below 20%: stay inside ±0.05'}</text>
            </>
          ) : (
            <>
              <path d={`${at([[-0.33, 0.12], [-0.33, 1], [0.33, 1], [0.33, 0.12]])} Z`}
                fill={tone} fillOpacity={0.1} stroke={tone} strokeWidth={2.2} />
              <path d={`${at([[-0.2, 0.12], [-0.2, 0.04], [0.2, 0.04], [0.2, 0.12]])} Z`}
                fill={tone} fillOpacity={0.05} stroke={tone} strokeWidth={1} strokeDasharray="4 4" />
              <text x={x(0)} y={y(0.055)} textAnchor="middle" fontSize={10} fill="var(--color-text-muted)">{isNarrow(PQ) ? 'no figure' : 'narrower: no figure printed'}</text>
            </>
          )}
          {r && (
            <g>
              <line x1={x(-r.lead)} x2={x(r.lag)} y1={y(p)} y2={y(p)} stroke="var(--color-text)" strokeWidth={2} />
              <circle cx={x(-r.lead)} cy={y(p)} r={4} fill="var(--color-text)" />
              <circle cx={x(r.lag)} cy={y(p)} r={4} fill="var(--color-text)" />
              <text x={x(-r.lead) - 7} y={y(p) + 4} textAnchor="end" fontSize={11} fill="var(--color-text)">−{mvar(r.lead)}</text>
              <text x={x(r.lag) + 7} y={y(p) + 4} fontSize={11} fill="var(--color-text)">+{mvar(r.lag)}{isNarrow(PQ) ? '' : ' MVAr'}</text>
            </g>
          )}
        </svg>
      </ChartBox>
      <p role="status" style={{ margin: '8px 0', color: 'var(--color-text)', fontWeight: 600 }}>{answer}</p>
      <div style={gridStyle}>
        <Slider label="Plant size" value={size} min={10} max={300} step={5} onChange={setSize} fmt={v => `${v} MW`} />
        <Slider label="Output now" value={out} min={0} max={100} step={1} onChange={setOut} fmt={v => `${v}%`} />
      </div>
      <p style={note}>
        {gb
          ? 'Onshore plant. Grid Code Figure ECC.6.3.2.4(c); G99 Figure 13.15 has the same shape. For voltage near nominal, measured at the entry or connection point. NESO or the DNO may ask for the dark corner. The figures stop at zero output, so for a battery that is importing, ask. Type B: 0.95 power factor each way at full output only.'
          : 'EirGrid PPM1.6.3 and SONI CC.S2.1.3.2, for onshore plant connected to transmission, measured at the connection point. Batteries hold the same MVAr from full export to full import. Below 12% the codes draw a narrower box without a value; in NI the generator proposes it. In NI the full box is for voltage control and reactive dispatch; in power factor mode only the triangle from full output to zero applies, and batteries have a second one for import.'}
      </p>
    </>
  );
}

function GbVoltageChart() {
  const [VQ, frameRef] = useFrame(VQ_BASE);
  const { x, y } = scales(VQ);
  const Q = 0.33;
  const pts: [number, number][] = [[-Q, 1.05], [0, 1.05], [Q, 1], [Q, 0.95], [0, 0.95], [-Q, 1]];
  return (
    <>
      <ChartBox ref={frameRef} label="GB Type C and D park module at 33 kV and below: reactive range against voltage at full output">
        <svg viewBox={`0 0 ${VQ.W} ${VQ.H}`} className="fg-svg">
          <Axes f={VQ} xTicks={[-Q, 0, Q]} yTicks={[0.95, 1, 1.05]}
            xLabel="Q / Pmax  (− absorb · + produce)" yLabel="voltage (pu)" xFmt={v => v.toFixed(2)} yFmt={v => v.toFixed(2)} />
          <path d={`${polyline(pts.map(([q, u]) => ({ x: x(q), y: y(u) })))} Z`}
            fill="var(--fg-gb)" fillOpacity={0.12} stroke="var(--fg-gb)" strokeWidth={2.2} />
          <text x={x(-0.31)} y={y(1.037)} fontSize={11} fill="var(--color-text)">{isNarrow(VQ) ? 'absorb' : 'high voltage: absorb'}</text>
          <text x={x(0.31)} y={y(0.96)} textAnchor="end" fontSize={11} fill="var(--color-text)">{isNarrow(VQ) ? 'produce' : 'low voltage: produce'}</text>
        </svg>
      </ChartBox>
      <p style={note}>
        Grid Code Figure ECC.6.3.2.4(b): full output, entry point at 33 kV or below. The corners are 0.95 power factor. At 1.05 pu
        the plant needs no producing range, and at 0.95 pu no absorbing range, because more of either would push the voltage the
        wrong way. Above 33 kV, Figure ECC.6.3.2.4(a) has the same idea with wider voltage limits. G99 prints the corners of its
        matching Figure 13.13: the full range both ways holds from 0.97 to 1.03 pu.
      </p>
    </>
  );
}

function UqChart({ selected }: { selected: string }) {
  const [UQ, frameRef] = useFrame(UQ_BASE);
  const { x, y } = scales(UQ);
  return (
    <>
      <ChartBox ref={frameRef} label="Synchronous condenser voltage–reactive capability">
        <svg viewBox={`0 0 ${UQ.W} ${UQ.H}`} className="fg-svg">
          <Axes f={UQ} xTicks={[-0.4, 0, 0.4, 0.8]} yTicks={[0.875, 0.9, 1, 1.1]}
            xLabel="Q / MVA  (− absorb · + produce)" yLabel="voltage (pu)" xFmt={v => v.toFixed(1)} yFmt={v => v.toFixed(3)} />
          {SCU_BOXES.map(b => {
            const on = b.id === selected;
            return (
              <rect key={b.id} x={x(b.q0)} y={y(b.u1)} width={x(b.q1) - x(b.q0)} height={y(b.u0) - y(b.u1)}
                fill={on ? b.tone : 'none'} fillOpacity={on ? 0.12 : 0} stroke={b.tone}
                strokeWidth={on ? 2.4 : 1} strokeOpacity={on ? 1 : 0.35} />
            );
          })}
          {SCU_BOXES.filter(b => b.id === selected).map(b => (
            <g key="lab" fontSize={11}>
              <text x={x(b.q1) - 4} y={y(b.u1) - 4} textAnchor="end" fill={b.tone}>{b.label}: {b.u0}–{b.u1} pu</text>
              <text x={x(b.q0)} y={y(b.u0) + 12} fill={b.tone}>{b.q0}</text>
              <text x={x(b.q1)} y={y(b.u0) + 12} textAnchor="end" fill={b.tone}>+{b.q1}</text>
            </g>
          ))}
        </svg>
      </ChartBox>
      <p style={{ fontSize: '0.68rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: '8px 0 0' }}>
        {SCU_BOXES.find(b => b.id === selected)?.ref}. Producing 0.8 × MVA, absorbing 0.4 × MVA, held across the whole
        continuous voltage range — so the machine and transformer must be sized for the corners, not the middle.
      </p>
    </>
  );
}
