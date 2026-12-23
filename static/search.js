// 음식 검색: 한국어, 인도네시아어, 지금 화면 언어의 설명으로 찾는다. 띄어쓰기와 붙임표는 무시한다.
const field = document.querySelector("#food-search");
if (field) {
  const list = document.querySelector("#food-results"), rows = [...list.querySelectorAll("li[data-key]")], none = list.querySelector(".none");
  const plain = s => s.toLowerCase().normalize("NFC").replace(/[\s-]/g, "");
  const keys = rows.map(r => plain(r.dataset.key));
  const update = () => {
    const q = plain(field.value);
    let found = 0;
    rows.forEach((r, i) => { r.hidden = !q || !keys[i].includes(q); if (!r.hidden) found++; });
    none.hidden = !q || found > 0;
    list.hidden = !q;
    field.setAttribute("aria-expanded", String(!!q));
  };
  const links = () => rows.filter(r => !r.hidden).map(r => r.querySelector("a"));
  field.addEventListener("input", update);
  field.addEventListener("focus", update);
  field.addEventListener("keydown", e => {
    if (e.isComposing) return;
    if (e.key === "Enter") { e.preventDefault(); links()[0]?.click(); }
    if (e.key === "ArrowDown") { e.preventDefault(); links()[0]?.focus(); }
  });
  list.addEventListener("keydown", e => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], all = links();
    if (step) { e.preventDefault(); (all[all.indexOf(document.activeElement) + step] ?? field).focus(); }
  });
  const close = () => { list.hidden = true; field.setAttribute("aria-expanded", "false"); };
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  document.addEventListener("click", e => { if (!e.target.closest(".search")) close(); });
}
