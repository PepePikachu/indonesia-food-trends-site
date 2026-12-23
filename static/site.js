// 정적 사이트에서만 쓴다. 서버가 하던 주 선택과 순위 비교를 브라우저에서 한다.
const pre = document.currentScript.dataset.prefix;  // 첫 화면이 아닌 자료는 파일 이름 앞에 자료 이름이 붙는다
const week = document.querySelector("select[name=week]"), kind = document.querySelector("select[name=food_type]");
if (week) week.form.onchange = () => { location.href = `${pre}week-${week.value}${kind.selectedIndex ? `-${kind.selectedIndex}` : ""}.html`; };

const before = document.querySelector("select[name=before]"), after = document.querySelector("select[name=after]");
if (before) before.form.onchange = async () => {
  const { foods, ranks } = await (await fetch(`${pre}ranks.json`)).json();
  const a = ranks[before.value], b = ranks[after.value], body = document.querySelector("tbody");
  const heads = document.querySelectorAll("thead th");
  [before, after].forEach((s, i) => { heads[i + 1].textContent = s.selectedOptions[0].textContent.replace(/^\d+년 /, ""); });
  const rows = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort((x, y) => (b[x] ?? 999) - (b[y] ?? 999) || (a[x] ?? 999) - (a[y] ?? 999));
  body.replaceChildren(...rows.map(id => {
    const tr = document.createElement("tr"), cell = (text, name) => { const td = tr.insertCell(); td.className = name ?? ""; td.textContent = text; return td; };
    const link = document.createElement("a"); link.href = `${pre}food-${id}.html`; link.textContent = foods[id]; cell("").append(link);
    cell(a[id] ?? "순위 밖", "n"); cell(b[id] ?? "순위 밖", "n");
    const mark = document.createElement("span"), move = a[id] && b[id] ? a[id] - b[id] : null;
    mark.className = !move ? "muted" : move > 0 ? "up" : "down";
    mark.textContent = move == null ? (b[id] ? "새로 진입" : "이탈") : move > 0 ? `▲ ${move}` : move < 0 ? `▼ ${-move}` : "–";
    cell("").append(mark);
    return tr;
  }));
};
