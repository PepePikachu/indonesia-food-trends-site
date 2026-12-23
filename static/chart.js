// 선 그래프: 가로 위치를 따라가는 안내선과 값 표를 함께 만든다.
const TEXT = JSON.parse(document.body.dataset.text), LANG = document.documentElement.lang;  // 화면 언어의 말. app/i18n.py가 넣는다
const NS = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };
const el = (tag, text, parent) => { const e = document.createElement(tag); if (text != null) e.textContent = text; parent?.append(e); return e; };
const color = i => `var(--s${i + 1})`;

function draw(box) {
  const { labels, series, invert, marks = [] } = JSON.parse(box.dataset.chart);
  const values = series.flatMap(s => s.values).filter(v => v != null);
  if (!values.length) { el("p", TEXT.empty, box); return; }
  const show = v => v == null ? "-" : invert ? TEXT.rank.replace("{n}", v) : v.toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false });
  if (series.length > 1) {
    const legend = el("div", null, box); legend.className = "legend";
    series.forEach((s, i) => { const row = el("span", null, legend); const k = el("i", null, row); k.className = "key"; k.style.background = color(i); row.append(s.name); });
  }
  const width = Math.max(320, box.clientWidth), W = width, H = 240, L = 44, R = 14, T = marks.length ? 30 : 10, B = 26;
  const top = Math.max(...values), step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000].find(s => top / s <= 4) || top / 4;
  const min = invert ? 1 : 0, max = invert ? Math.max(5, top) : Math.ceil(top / step) * step;
  const x = i => L + (W - L - R) * i / Math.max(1, labels.length - 1);
  const y = v => { const p = (v - min) / (max - min || 1); return T + (H - T - B) * (invert ? p : 1 - p); };
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, tabindex: 0, role: "img", "aria-label": `${series.map(s => s.name).join(", ")} ${TEXT.chart}` }, box);
  const ticks = invert ? [1, Math.round((1 + max) / 2), max] : Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  ticks.forEach(t => { svgEl("line", { x1: L, x2: W - R, y1: y(t), y2: y(t), stroke: "var(--line)" }, svg); svgEl("text", { x: L - 8, y: y(t) + 4, "text-anchor": "end" }, svg).textContent = t; });
  const every = Math.ceil(labels.length / (W < 600 ? 3 : 7));
  labels.forEach((d, i) => { if (i % every === 0 && x(i) < W - 50) svgEl("text", { x: x(i), y: H - 6 }, svg).textContent = d.slice(2, 7); });
  const spots = marks.map(m => ({ n: m.n, px: x(labels.indexOf(m.week)) })).filter((m, i) => labels.includes(marks[i].week));
  let lastPx = -99, lift = 0;
  spots.forEach(m => {
    lift = m.px - lastPx < 20 ? 1 - lift : 0; lastPx = m.px;
    svgEl("line", { x1: m.px, x2: m.px, y1: T, y2: H - B, stroke: "var(--muted)", "stroke-dasharray": "3 4", opacity: .7 }, svg);
    svgEl("circle", { cx: m.px, cy: 10 + lift * 18, r: 9, class: "mark" }, svg);
    svgEl("text", { x: m.px, y: 14 + lift * 18, "text-anchor": "middle", class: "mark-n" }, svg).textContent = m.n;
  });
  series.forEach((s, n) => {
    let d = "", pen = false;
    s.values.forEach((v, i) => { if (v == null) { pen = false; return; } d += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`; pen = true; });
    svgEl("path", { d, fill: "none", stroke: color(n), "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
  });
  const hair = svgEl("line", { y1: T, y2: H - B, stroke: "var(--muted)", visibility: "hidden" }, svg);
  const tip = el("div", null, box); tip.className = "tip"; tip.hidden = true;
  let at = labels.length - 1;
  const hover = i => {
    at = Math.min(labels.length - 1, Math.max(0, i));
    hair.setAttribute("x1", x(at)); hair.setAttribute("x2", x(at)); hair.setAttribute("visibility", "visible");
    tip.replaceChildren(); el("div", TEXT.of_week.replace("{d}", labels[at]), tip);
    series.forEach((s, n) => { const row = el("div", null, tip); const k = el("i", null, row); k.className = "key"; k.style.background = color(n); el("b", show(s.values[at]), row); row.append(` ${s.name}`); });
    tip.hidden = false;
    const px = x(at) / W * box.clientWidth;
    tip.style.left = `${px > box.clientWidth / 2 ? px - tip.offsetWidth - 12 : px + 12}px`;
  };
  const leave = () => { tip.hidden = true; hair.setAttribute("visibility", "hidden"); };
  svg.addEventListener("pointermove", e => { const r = svg.getBoundingClientRect(); hover(Math.round(((e.clientX - r.left) / r.width * W - L) / (W - L - R) * (labels.length - 1))); });
  svg.addEventListener("pointerleave", leave); svg.addEventListener("blur", leave); svg.addEventListener("focus", () => hover(at));
  svg.addEventListener("keydown", e => { const m = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (m) { e.preventDefault(); hover(at + m); } });

  const more = el("details", null, box); el("summary", TEXT.table, more);
  const wrap = el("div", null, more); wrap.className = "scroll";
  const table = el("table", null, wrap), head = el("tr", null, el("thead", null, table)), body = el("tbody", null, table);
  el("th", TEXT.week, head); series.forEach(s => { el("th", s.name, head).className = "n"; });
  labels.map((d, i) => [d, i]).reverse().forEach(([d, i]) => { const tr = el("tr", null, body); el("td", d, tr); series.forEach(s => { el("td", show(s.values[i]), tr).className = "n"; }); });
}
document.querySelectorAll("[data-chart]").forEach(draw);
