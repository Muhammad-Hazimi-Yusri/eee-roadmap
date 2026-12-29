// src/lib/field-guide/classify.ts
// From "country, plant, MW, kV" to the class that picks the rules, and the sheet to open.
// Every line names the clause it comes from; the limits are the ones in the landscape topic.

export type Place = 'gb-tx' | 'gb-dno' | 'ie' | 'ni-tx' | 'ni-dist';
/** Whose transmission area a GB plant sits in. It sets the Large, Medium and Small limits. */
export type Area = 'ngte' | 'spt' | 'shet' | 'offshore';
export type Kind = 'battery' | 'ppm' | 'synchronous' | 'syncon';

export interface Plant { place: Place; area: Area; kind: Kind; mw: number; kv: number }
export interface Line { label: string; text: string; refs: string[] }
export interface Answer { lines: Line[]; sheet: string | null }

/** GB, the same in the Grid Code and G99. Type D also catches anything at 110 kV or above. */
export function gbType(mw: number, kv: number): 'A' | 'B' | 'C' | 'D' {
  if (kv >= 110 || mw >= 50) return 'D';
  return mw >= 10 ? 'C' : mw >= 1 ? 'B' : 'A';
}

/** Medium exists only in England and Wales. */
export function gbSize(mw: number, area: Area): 'Large' | 'Medium' | 'Small' {
  const large = { ngte: 100, spt: 30, shet: 10, offshore: 10 }[area];
  if (mw >= large) return 'Large';
  return area === 'ngte' && mw >= 50 ? 'Medium' : 'Small';
}

const SHEET: Record<Place, Partial<Record<Kind, string>>> = {
  'gb-tx': { battery: 'battery-gb-transmission', ppm: 'wind-solar-gb-transmission' },
  'gb-dno': { battery: 'battery-gb-dno', ppm: 'wind-solar-gb-dno', synchronous: 'engine-gb-dno' },
  ie: { battery: 'battery-ireland', ppm: 'wind-solar-ireland', syncon: 'syncon-ireland' },
  'ni-tx': { battery: 'battery-ni', ppm: 'wind-solar-ni', syncon: 'syncon-ni' },
  'ni-dist': { battery: 'battery-ni', ppm: 'wind-solar-ni' },
};

export function classify(plant: Plant): Answer {
  // The offshore limit is only for stations directly connected to an offshore transmission system (GD, Large Power
  // Station (a)(iv)). On a DNO network the area where the cable lands decides; without one, take England and Wales.
  const p = plant.place === 'gb-dno' && plant.area === 'offshore' ? { ...plant, area: 'ngte' as const } : plant;
  // An embedded Large station follows the Grid Code, so it needs the Grid Code sheet: G99's leaves duties out.
  const large = p.place === 'gb-dno' && gbSize(p.mw, p.area) === 'Large';
  const sheet = SHEET[large ? 'gb-tx' : p.place][p.kind] ?? null;
  const lines: Line[] = [];
  const add = (label: string, text: string, ...refs: string[]) => { lines.push({ label, text, refs }); };

  if (p.place === 'gb-tx' || p.place === 'gb-dno') {
    if (p.kind === 'syncon') {
      add('Class', p.place === 'gb-dno'
        ? 'No Type. G99’s technical rules do not in general apply to synchronous condensers. Ask the DNO what the site needs.'
        : 'No Type: the Grid Code defines condensers apart from generators. Agree the requirements with NESO.',
      p.place === 'gb-dno' ? 'erec-g99/7.1.7' : 'grid-code/GD.Synchronous-Compensation');
      return { lines, sheet };
    }
    const type = gbType(p.mw, p.kv);
    const size = gbSize(p.mw, p.area);
    // Inverters behind one connection point are one module; engines are one each, so their own MW decides.
    const engines = p.kind === 'synchronous' && p.kv < 110 && p.mw >= 1;
    add('Type', `Type ${type}${p.kv >= 110 && p.mw < 50 ? ', because it connects at 110 kV or above' : ''}${engines ? ', if it is one machine. With several engines, each has its own Type by its own MW' : ''}`,
      p.place === 'gb-dno' ? 'erec-g99/4' : 'grid-code/GD.PGM-Types', ...(engines ? ['grid-code/GD.Synchronous-PGM'] : []));
    add('Size', `${size} Power Station, by the whole site’s MW`, 'grid-code/GD.Large');
    if (p.place === 'gb-tx') add('Rulebook', 'NESO Grid Code, European Connection Conditions (ECC)', 'grid-code/ECC.6.3.2');
    else if (size === 'Large') add('Rulebook', 'NESO Grid Code (ECC), with NESO’s compliance process. The DNO still applies parts of G99', 'erec-g99/6.1.6');
    else if (size === 'Medium') add('Rulebook', 'G99, and the Grid Code’s main connection conditions: directly with a Bilateral Agreement, otherwise through the DNO', 'grid-code/ECC.3.3', 'erec-g99/6.1.6');
    else add('Rulebook', 'G99', 'erec-g99/4');
    return { lines, sheet };
  }

  const ni = p.place !== 'ie';
  const code = ni ? 'soni-grid-code' : 'eirgrid-grid-code';
  if (p.kind === 'battery') {
    add('Status', 'Non-RfG unit by definition, however new it is', `${code}/Glossary.RfG`);
    if (ni) add('Confirm', `SONI applies its whole PPM schedule to storage, RfG clauses included${p.place === 'ni-dist' ? ' (on distribution, by CC.S2.2.7.2)' : ''}. Ask SONI in writing which curve it wants`, 'soni-grid-code/CC.S2.1.12.2');
  } else if (p.kind === 'syncon') {
    add('Status', `Neither a generator nor demand: synchronous condensers have their own section${p.place === 'ni-dist' ? ', written for transmission connections' : ''}`, ni ? 'soni-grid-code/CC.S4.1.8.1' : 'eirgrid-grid-code/SCU1');
  } else {
    add('Status', 'RfG unit if it is new. Plant under the old rules is Non-RfG: check the dates', `${code}/Glossary.RfG`);
  }
  if (p.place === 'ni-dist') {
    add('Limit', p.kind === 'ppm' || p.kind === 'battery'
      ? p.mw >= 5 ? 'At 5 MW or more, the SONI Grid Code’s distribution schedule applies' : 'Below 5 MW most of the SONI Grid Code’s rules do not reach it. G99/NI is not held here: ask NIE Networks'
      : 'Check with SONI and NIE Networks which schedule applies', 'soni-grid-code/CC.S2.2.3.4');
  }
  add('Rulebook', ni ? 'SONI Grid Code' : 'EirGrid Grid Code', code);
  return { lines, sheet };
}
