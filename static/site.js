// 정적 사이트에서만 쓴다. 서버가 하던 주 선택과 순위 비교를 브라우저에서 한다.
const pre = document.currentScript.dataset.prefix;  // 첫 화면이 아닌 자료는 파일 이름 앞에 자료 이름이 붙는다
const week = document.querySelector("select[name=week]"), kind = document.querySelector("select[name=food_type]");
if (week) week.form.onchange = () => { location.href = `${pre}week-${week.value}${kind.selectedIndex ? `-${kind.selectedIndex}` : ""}.html`; };

const before = document.querySelector("select[name=before]"), after = document.querySelector("select[name=after]");
const langs = document.querySelectorAll(".lang a");
const compare = async () => {
  history.replaceState(null, "", `#${before.value},${after.value}`);
  langs.forEach(a => { a.hash = location.hash; });  // 언어를 바꿔도 고른 두 주를 그대로 연다
  const { foods, ranks } = await (await fetch(`${pre}ranks.json`)).json();
  const a = ranks[before.value], b = ranks[after.value], body = document.querySelector("tbody");
  const heads = document.querySelectorAll("thead th");
  [before, after].forEach((s, i) => { heads[i + 1].textContent = s.selectedOptions[0].dataset.short; });
  const rows = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort((x, y) => (b[x] ?? 999) - (b[y] ?? 999) || (a[x] ?? 999) - (a[y] ?? 999));
  body.replaceChildren(...rows.map(id => {
    const tr = document.createElement("tr"), cell = (text, name) => { const td = tr.insertCell(); td.className = name ?? ""; td.textContent = text; return td; };
    const link = document.createElement("a"); link.href = `${pre}food-${id}.html`; link.textContent = foods[id]; cell("").append(link);
    cell(a[id] ?? TEXT.out, "n"); cell(b[id] ?? TEXT.out, "n");
    const mark = document.createElement("span"), move = a[id] && b[id] ? a[id] - b[id] : null;
    mark.className = !move ? "muted" : move > 0 ? "up" : "down";
    mark.textContent = move == null ? (b[id] ? TEXT.entered : TEXT.left) : move > 0 ? `▲ ${move}` : move < 0 ? `▼ ${-move}` : "–";
    cell("").append(mark);
    return tr;
  }));
};
if (before) {
  before.form.onchange = compare;
  const [b, a] = location.hash.slice(1).split(","), has = (s, v) => [...s.options].some(o => o.value === v);
  if (has(before, b) && has(after, a)) { before.value = b; after.value = a; compare(); }
}
