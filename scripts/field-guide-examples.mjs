/**
 * field-guide-examples.mjs
 *
 * Worked examples for the field guide. Authors write givens and formulas in
 * YAML; the numbers on the page are computed here, never typed. Each step can
 * carry `expect`, a value the author worked out separately: if the computed
 * value disagrees, the build fails.
 *
 *   examples:
 *     - id: droop-from-nominal
 *       title: "Droop from 50 Hz or from the deadband edge?"
 *       question: "Frequency falls to {f} Hz. How much must it add?"
 *       given:
 *         - { name: P,  tex: 'P_{RC}', value: 40, unit: "MW", say: "Registered Capacity" }
 *         - { name: f,  tex: 'f',      value: 49.9, unit: "Hz", digits: 2, say: "Frequency" }
 *       steps:
 *         - { name: df, tex: '\Delta f', expr: "50 - f", unit: "Hz", digits: 2, say: "Deviation", expect: 0.1 }
 *       answer: "It must add {dP} MW."
 *       takeaway: "..."
 *       refs: [ ... ]
 *
 * `{name}` in question/say/answer/takeaway becomes the formatted value.
 * Expressions use mathjs syntax; trigonometry is in radians (write 30 deg as 30*pi/180).
 */

import { create, all } from 'mathjs';
import katex from 'katex';

const math = create(all);
const NAME = /^[A-Za-z][A-Za-z0-9_]*$/;

export function fmt(value, digits) {
  if (digits !== undefined) return value.toFixed(digits);
  return String(Number(value.toPrecision(6)));
}

// KaTeX has no "·" in text mode, so "MW·s" becomes \text{MW}{\cdot}\text{s}.
const unitTex = u => (u ? `\\ ${u.split('·').map(p => `\\text{${p.replace(/%/g, '\\%')}}`).join('{\\cdot}')}` : '');
const signed = s => (s.startsWith('-') ? `\\left(${s}\\right)` : s);

/**
 * For display only: a / 50 / (s / 100) * P becomes one fraction, a·100·P over 50·s,
 * where mathjs would stack fractions three deep. The value is computed from the original.
 */
export function flattenFractions(node) {
  const bare = n => (n.isParenthesisNode ? bare(n.content) : n);
  const chain = n => n.isOperatorNode && n.args.length === 2 && (n.op === '*' || n.op === '/');
  const factors = n => {
    const b = bare(n);
    if (!chain(b)) return { num: [n.map(flattenFractions)], den: [], divisions: 0 };
    const [x, y] = b.args.map(factors);
    return b.op === '*'
      ? { num: [...x.num, ...y.num], den: [...x.den, ...y.den], divisions: x.divisions + y.divisions }
      : { num: [...x.num, ...y.den], den: [...x.den, ...y.num], divisions: x.divisions + y.divisions + 1 };
  };
  if (!chain(node)) return node.map(flattenFractions);
  const { num, den, divisions } = factors(node);
  if (divisions < 2) return node.map(flattenFractions);
  const product = list => list.reduce((a, b) => new math.OperatorNode('*', 'multiply', [a, b]));
  return new math.OperatorNode('/', 'divide', [product(num), product(den)]);
}

/** Returns the example ready to render (TeX strings), pushing readable messages to `errors`. */
export function evaluateExample(ex, where, errors) {
  const at = `${where} example "${ex.id ?? '?'}"`;
  const fail = msg => { errors.push(`${at}: ${msg}`); return null; };
  for (const f of ['id', 'title', 'question', 'answer']) if (!ex[f]) return fail(`missing "${f}"`);

  const scope = {};
  const shown = {};
  const tex = { pi: '\\pi' };
  const define = (item, value) => {
    if (!NAME.test(item.name ?? '')) return fail(`bad name "${item.name}"`);
    if (item.name in scope) return fail(`"${item.name}" is defined twice`);
    if (typeof value !== 'number' || !Number.isFinite(value)) return fail(`"${item.name}" is not a finite number`);
    scope[item.name] = value;
    shown[item.name] = fmt(value, item.digits);
    tex[item.name] = item.tex ?? item.name;
    return value;
  };

  const before = errors.length;
  const given = [];
  for (const g of ex.given ?? []) {
    define(g, g.value);
    given.push({ say: g.say ?? '', tex: `${tex[g.name]} = ${shown[g.name]}${unitTex(g.unit)}` });
  }

  const steps = [];
  for (const s of ex.steps ?? []) {
    let node;
    try { node = math.parse(s.expr); } catch (e) { fail(`cannot read "${s.expr}" (${e.message})`); continue; }
    const symbols = node.filter((n, path, parent) => n.isSymbolNode && !(parent?.isFunctionNode && path === 'fn'));
    const unknown = symbols.map(n => n.name).filter(n => !(n in scope) && n !== 'pi');
    if (unknown.length) { fail(`"${s.expr}" uses undefined ${[...new Set(unknown)].join(', ')}`); continue; }
    let value;
    try { value = node.evaluate({ ...scope }); } catch (e) { fail(`"${s.expr}" failed (${e.message})`); continue; }

    // The leading space matters: mathjs emits "\\cdot" directly before the operand,
    // and "\\cdotP" would be an undefined LaTeX command.
    const display = flattenFractions(node);
    if (Math.abs(display.evaluate({ ...scope }) - value) > 1e-9 * Math.max(1, Math.abs(value))) { fail(`"${s.expr}" changed value when drawn as one fraction`); continue; }
    const render = (from, symbol) => from.toTex({ parenthesis: 'auto', handler: n => (n.isSymbolNode ? ` ${symbol(n.name)}` : undefined) }).trim();
    const forms = from => [render(from, n => tex[n] ?? n), render(from, n => (n === 'pi' ? '\\pi' : signed(shown[n])))];
    if (define(s, value) === null) continue;

    if (s.expect !== undefined) {
      const tol = s.tol ?? Math.max(Math.abs(s.expect) * 0.005, 1e-9);
      if (Math.abs(value - s.expect) > tol) fail(`${s.name} comes to ${value}, but the author expected ${s.expect}`);
    }
    const line = from => `${[...new Set([tex[s.name], ...forms(from)])].join(' = ')} = ${shown[s.name]}${unitTex(s.unit)}`;
    // `tex` is the formula as written, which a reviewer checked; `drawn` is the same with stacked fractions made one.
    const [written, drawn] = [line(node), line(display)];
    steps.push({ say: s.say ?? '', tex: written, ...(drawn !== written && { drawn }) });
  }
  if (steps.length === 0) fail('has no steps');
  if (!(ex.steps ?? []).some(s => s.expect !== undefined)) fail('needs at least one step with an independently worked "expect" value');

  const fill = text => String(text ?? '').replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g, (m, n) => {
    if (n in shown) return shown[n];
    fail(`text refers to undefined {${n}}`);
    return m;
  });
  for (const line of [...given, ...steps]) {
    for (const t of [line.tex, line.drawn ?? '']) {
      try { katex.renderToString(t, { throwOnError: true }); } catch (e) { fail(`LaTeX does not render: ${t} (${e.message})`); }
    }
  }
  const out = {
    id: ex.id, title: ex.title, question: fill(ex.question), given,
    steps: steps.map(s => ({ ...s, say: fill(s.say) })),
    answer: fill(ex.answer), takeaway: fill(ex.takeaway),
  };
  return errors.length > before ? null : out;
}
