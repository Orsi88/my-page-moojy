// Gráficos dos blocos ```chart, desenhados na publicação como SVG (sem JavaScript para o visitante).
// O JSON é lido pelo parseChart do Moki (@mooju/moki-render/chart); o desenho segue o do chat do Moki
// (app/src/chat-charts.ts): eixos com 5 marcas, valores sobre as barras, legenda, dica no <title>.
import { parseChart, type ChartSpec } from '@mooju/moki-render/chart';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const number = (v: number) => fmt.format(v);
const color = (i: number) => `var(--chart-${(i % 8) + 1})`;
const n2 = (v: number) => Math.round(v * 10) / 10; // SVG menor
const tip = (text: string) => `<title>${esc(text)}</title>`;

function axes(spec: ChartSpec, draw: (x: (i: number) => number, y: (v: number) => number, band: number) => string) {
  const W = 640, H = 300, left = 52, right = 16, top = 24, bottom = 48; // top 24: o valor do ponto mais alto não é cortado
  const all = spec.series.flatMap((s) => s.values);
  const max = Math.max(0, ...all), min = Math.min(0, ...all);
  const span = max - min || 1;
  const y = (v: number) => n2(top + (H - top - bottom) * (1 - (v - min) / span));
  const band = (W - left - right) / spec.labels.length;
  const x = (i: number) => n2(left + band * i + band / 2);
  let out = '';
  for (let k = 0; k <= 4; k++) {
    const v = min + (span * k) / 4;
    out += `<line x1="${left}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" class="chart-grid"/>`;
    out += `<text x="${left - 6}" y="${y(v) + 4}" text-anchor="end" class="chart-tick">${number(v)}</text>`;
  }
  spec.labels.forEach((label, i) => {
    const short = label.length > 14 ? `${label.slice(0, 13)}…` : label;
    out += `<text x="${x(i)}" y="${H - bottom + 18}" text-anchor="middle" class="chart-tick">${esc(short)}${tip(label)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart-svg"${aria(spec)}>${out}${draw(x, y, band)}</svg>`;
}

const aria = (spec: ChartSpec) => ` role="img" aria-label="${esc(spec.title)}"`;

const bars = (spec: ChartSpec) =>
  axes(spec, (x, y, band) => {
    const n = spec.series.length, width = Math.min(48, (band * 0.75) / n);
    return spec.series
      .map((s, j) =>
        s.values
          .map((v, i) => {
            const cx = n2(x(i) - (width * n) / 2 + width * j);
            const top = Math.min(y(v), y(0));
            let out =
              `<rect x="${cx}" y="${top}" width="${n2(Math.max(1, width - 2))}" height="${n2(Math.max(1, Math.abs(y(0) - y(v))))}" fill="${color(j)}" rx="2">` +
              `${tip(`${s.name} · ${spec.labels[i]}: ${number(v)}`)}</rect>`;
            if (spec.labels.length * n <= 24)
              out += `<text x="${n2(cx + width / 2 - 1)}" y="${top - 4}" text-anchor="middle" class="chart-value">${number(v)}</text>`;
            return out;
          })
          .join(''),
      )
      .join('');
  });

const lines = (spec: ChartSpec) =>
  axes(spec, (x, y) =>
    spec.series
      .map((s, j) => {
        let out = `<polyline points="${s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${color(j)}" stroke-width="2.5"/>`;
        s.values.forEach((v, i) => {
          out += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${color(j)}">${tip(`${s.name} · ${spec.labels[i]}: ${number(v)}`)}</circle>`;
          if (spec.labels.length <= 12 && spec.series.length === 1)
            out += `<text x="${x(i)}" y="${y(v) - 9}" text-anchor="middle" class="chart-value">${number(v)}</text>`;
        });
        return out;
      })
      .join(''),
  );

function pie(spec: ChartSpec) {
  const values = spec.series[0].values;
  const total = values.reduce((a, b) => a + b, 0) || 1;
  let angle = -Math.PI / 2, out = '';
  values.forEach((v, i) => {
    const share = v / total, end = angle + share * 2 * Math.PI;
    const [x1, y1, x2, y2] = [150 + 120 * Math.cos(angle), 150 + 120 * Math.sin(angle), 150 + 120 * Math.cos(end), 150 + 120 * Math.sin(end)].map(n2);
    const title = tip(`${spec.labels[i]}: ${number(v)} (${Math.round(share * 100)}%)`);
    out +=
      share >= 0.9999
        ? `<circle cx="150" cy="150" r="120" fill="${color(i)}">${title}</circle>`
        : `<path d="M150 150 L${x1} ${y1} A120 120 0 ${share > 0.5 ? 1 : 0} 1 ${x2} ${y2} Z" fill="${color(i)}">${title}</path>`;
    angle = end;
  });
  return `<svg viewBox="0 0 300 300" class="chart-svg pie"${aria(spec)}>${out}</svg>`;
}

function legend(spec: ChartSpec) {
  const total = spec.series[0].values.reduce((a, b) => a + b, 0) || 1;
  const entries =
    spec.type === 'pie'
      ? spec.labels.map((l, i) => `${l}: ${number(spec.series[0].values[i])} (${Math.round((spec.series[0].values[i] / total) * 100)}%)`)
      : spec.series.map((s) => s.name);
  return `<ul class="chart-legend">${entries.map((t, i) => `<li><span style="background:${color(i)}"></span>${esc(t)}</li>`).join('')}</ul>`;
}

const table = (spec: ChartSpec) =>
  `<table><thead><tr><th></th>${spec.series.map((s) => `<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>` +
  spec.labels.map((l, i) => `<tr><th>${esc(l)}</th>${spec.series.map((s) => `<td>${number(s.values[i])}</td>`).join('')}</tr>`).join('') +
  `</tbody></table>`;

/** O HTML do gráfico, ou o motivo (com o código) quando o bloco não é um gráfico válido. */
export function chartHtml(source: string, t: { chart: string; chartError: string; viewData: string }): string {
  const spec = parseChart(source);
  if ('error' in spec) {
    const reason = spec.error.replace(/\{(\w+)\}/g, (_, k: string) => String(spec.values?.[k] ?? k));
    return (
      `<figure class="moki-block" data-moki="chart"><p class="moki-block__error">${esc(t.chartError)} ${esc(reason)}</p>` +
      `<pre><code>${esc(source)}</code></pre></figure>`
    );
  }
  // Sem título, o desenho ainda tem um nome para leitores de tela.
  const named = { ...spec, title: spec.title || t.chart };
  const svg = spec.type === 'pie' ? pie(named) : spec.type === 'line' ? lines(named) : bars(named);
  return (
    `<figure class="moki-block moki-chart" data-moki="chart">` +
    (spec.title ? `<figcaption>${esc(spec.title)}</figcaption>` : '') +
    svg +
    (spec.type === 'pie' || spec.series.length > 1 ? legend(spec) : '') +
    `<details><summary>${esc(t.viewData)}</summary>${table(spec)}</details></figure>`
  );
}
