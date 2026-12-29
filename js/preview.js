import { $, element, icon } from "./ui.js";
import { state } from "./state.js";
import { paginate } from "./pagination.js";
const viewport = $("#viewport"),
  sheets = $("#sheets");
let result,
  scale,
  current = 0,
  frame,
  paperWidth,
  paperHeight;
export const printable = () => result && !result.empty && !result.extra.length;
function indicate() {
  current =
    sheets.children[1] &&
    sheets.children[1].getBoundingClientRect().top <
      viewport.getBoundingClientRect().top + viewport.clientHeight * 0.5
      ? 1
      : 0;
  $("#pageCount").textContent =
    "Página " + (current + 1) + " de " + result.usage.length;
  $("#prev").disabled = !current;
  $("#next").disabled = current === result.usage.length - 1;
  $("#usage").value = result.usage[current];
  $("#percent").textContent = result.usage[current] + "%";
}
function resize() {
  if (!result || !viewport.clientWidth) return;
  const width = paperWidth;
  const room =
    viewport.clientWidth - parseFloat(getComputedStyle(sheets).paddingLeft) * 2;
  scale = state.zoom === "fit" ? Math.min(1.2, room / width) : state.zoom / 100;
  for (const holder of sheets.children) {
    const paper = holder.firstChild;
    paper.style.transform = "scale(" + scale + ")";
    holder.style.width = width * scale + "px";
    holder.style.height = paperHeight * scale + "px";
  }
  $("#scale").textContent = Math.round(scale * 100) + "%";
  $("#minus").disabled = scale <= 0.2;
  $("#plus").disabled = scale >= 1.8;
  $("#fit").ariaPressed = state.zoom === "fit";
  indicate();
}
export function render() {
  cancelAnimationFrame(frame);
  const temp = element("div", "measurement");
  document.body.append(temp);
  result = paginate(temp);
  const size = temp.firstChild.getBoundingClientRect();
  paperWidth = size.width;
  paperHeight = size.height;
  const holders = [...temp.children].map((paper, i) => {
    const holder = element("div", "holder");
    paper.ariaLabel = "Página " + (i + 1);
    holder.append(paper);
    return holder;
  });
  temp.remove();
  sheets.replaceChildren(...holders);
  resize();
  const warning = $("#warning");
  const message = result.extra.length
    ? "Limite de duas páginas excedido. Reduza o conteúdo para exportar. Trechos fora da prévia em " +
      result.extra.join(", ") +
      "."
    : "";
  if (warning.textContent !== message) warning.textContent = message;
  warning.hidden = !message;
  document.body.classList.toggle("blocked", !printable());
  $("#export").disabled = !printable();
  $("#export").title = result.empty
    ? "Preencha o currículo para exportar"
    : message;
  $("#mobileWarning").hidden = !message;
}
export function schedule() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
}
function zoom(value) {
  const center =
    (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
  const y = viewport.scrollTop / viewport.scrollHeight;
  state.zoom = value;
  resize();
  viewport.scrollTop = y * viewport.scrollHeight;
  viewport.scrollLeft =
    viewport.scrollWidth * center - viewport.clientWidth / 2;
}
function expand() {
  const on = document.body.classList.toggle("expanded");
  const b = $("#expand");
  b.replaceChildren(icon(on ? "minimize" : "maximize"));
  b.ariaLabel = b.title = on ? "Voltar ao editor" : "Ampliar pré-visualização";
}
export function initPreview() {
  $("#expand").onclick = expand;
  matchMedia("(max-width:820px)").addEventListener("change", (e) => {
    if (e.matches && document.body.classList.contains("expanded")) {
      expand();
      $("#viewTab").click();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      !$("dialog").open &&
      document.body.classList.contains("expanded")
    )
      expand();
  });
  $("#plus").onclick = () =>
    zoom(Math.min(180, Math.round(scale * 10) * 10 + 10));
  $("#minus").onclick = () =>
    zoom(Math.max(20, Math.round(scale * 10) * 10 - 10));
  $("#scale").onclick = () => zoom(100);
  $("#fit").onclick = () => zoom("fit");
  viewport.onscroll = indicate;
  $("#next").onclick = () =>
    (viewport.scrollTop =
      sheets.children[1].getBoundingClientRect().top -
      sheets.firstChild.getBoundingClientRect().top);
  $("#prev").onclick = () => (viewport.scrollTop = 0);
  for (const tab of ["edit", "view"]) {
    $("#" + tab + "Tab").onclick = () => {
      document.body.classList.toggle("view", tab === "view");
      $("#viewTab").ariaPressed = tab === "view";
      $("#editTab").ariaPressed = tab === "edit";
    };
  }
  new ResizeObserver(resize).observe(viewport);
  render();
  document.fonts.ready.then(render);
}
