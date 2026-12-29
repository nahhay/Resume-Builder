export const $ = (selector) => document.querySelector(selector);
export function element(tag, cls = "", text = "") {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}
export function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", "assets/icons/sprite.svg#" + name);
  svg.append(use);
  return svg;
}
export function button(label, symbol, onClick, cls = "", show = false) {
  const b = element("button", cls);
  b.type = "button";
  b.ariaLabel = label;
  b.title = label;
  if (symbol) b.append(icon(symbol));
  if (show) b.append(label);
  b.onclick = onClick;
  return b;
}
let timer;
export function notify(message) {
  const toast = $("#toast");
  toast.hidden = false;
  toast.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.hidden = true), 4000);
}
export function ask(title, detail, action, destructive = true) {
  const dialog = $("dialog");
  $("#question").textContent = title;
  $("#detail").textContent = detail;
  $("#accept").textContent = action;
  $("#accept").classList.toggle("destructive", destructive);
  dialog.returnValue = "";
  return new Promise((resolve) => {
    dialog.onclose = () => resolve(dialog.returnValue === "yes");
    dialog.showModal();
  });
}
