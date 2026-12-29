import { state, schema, section, record, move, filled } from "./state.js";
import { problem } from "./data.js";
import { $, button, element as el, icon, ask, notify } from "./ui.js";
import { schedule } from "./preview.js";

let opened,
  organizing = false,
  linksOpen = false,
  fieldId = 0;
const root = $("#sections");
const nameOf = (s) =>
  (s.type === "custom" && s.items[0].title.trim()) || schema[s.type][0];
function refresh(focus) {
  draw();
  if (focus) {
    const node = root.querySelector(focus);
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: "nearest" });
  }
  schedule();
}
function controls(list, index, onChange, label, remove) {
  const bar = el("div", "actions");
  for (const delta of [-1, 1]) {
    const direction = delta === 1 ? "baixo" : "cima";
    const b = button(
      "Mover " + label + " para " + direction,
      delta === 1 ? "arrow-down" : "arrow-up",
      () => {
        move(list, index, delta);
        onChange(index + delta);
        notify("Ordem atualizada.");
      },
    );
    b.disabled = !list[index + delta];
    bar.append(b);
  }
  if (remove)
    bar.append(button("Excluir " + label, "trash-2", remove, "danger"));
  return bar;
}
function visibility(s) {
  return button(
    s.hidden ? "Exibir seção" : "Ocultar seção",
    s.hidden ? "eye-off" : "eye",
    () => {
      s.hidden = !s.hidden;
      refresh('[data-section="' + state.sections.indexOf(s) + '"] .visibility');
      notify(
        s.hidden ? "Seção oculta no currículo." : "Seção visível no currículo.",
      );
    },
    "visibility",
  );
}
function field(type, row, descriptor, group) {
  const [key, label, kind = "text", size = ""] = descriptor;
  const box = el("div", "field " + size);
  const head = el("div", "label");
  const title = el("label", "", label);
  const id = "input-" + fieldId++;
  const input = el(
    Array.isArray(kind) ? "select" : kind === "textarea" ? "textarea" : "input",
  );
  input.id = title.htmlFor = id;
  if (Array.isArray(kind)) {
    input.add(new Option("Selecione", ""));
    kind.forEach((v) => input.add(new Option(v, v)));
  } else if (kind !== "textarea") {
    input.type = kind === "year" ? "number" : kind;
    if (kind === "month") input.max = "9999-12";
    if (kind === "year") {
      input.min = "1000";
      input.max = "9999";
      input.step = 1;
    }
    if (kind === "number") {
      input.min = "0.01";
      input.step = "any";
    }
  } else input.rows = type === "summary" ? 8 : type === "skills" ? 2 : 4;
  input.autocomplete = "off";
  if (kind === "checkbox") input.checked = row[key];
  else input.value = row[key];
  if (kind === "url") input.placeholder = "https://";
  if (kind === "month" && input.type === "text") input.placeholder = "AAAA-MM";
  if (type === "personal" && key === "state") input.placeholder = "UF";
  head.append(title);
  if (type === "personal") {
    const hidden = () => state.omitted.includes(key);
    const toggle = button(
      "",
      "",
      () => {
        if (hidden()) state.omitted = state.omitted.filter((k) => k !== key);
        else state.omitted.push(key);
        update();
        schedule();
      },
      "toggle",
    );
    function update() {
      box.classList.toggle("omitted", hidden());
      toggle.ariaLabel = toggle.title =
        (hidden() ? "Exibir " : "Ocultar ") + label;
      toggle.replaceChildren(icon(hidden() ? "eye-off" : "eye"));
    }
    update();
    head.append(toggle);
  }
  const error = el("small", "error");
  error.id = id + "-error";
  input.setAttribute("aria-describedby", error.id);
  if (kind === "checkbox") {
    head.prepend(input);
    box.append(head);
  } else box.append(head, input);
  box.append(error);
  let count;
  if (type === "summary") {
    count = el("small");
    box.append(count);
  }
  if (
    (type === "jobs" || type === "custom" || type === "projects") &&
    key === "text"
  )
    box.append(
      el(
        "small",
        "",
        "Para criar uma lista, comece cada linha com um hífen e um espaço.",
      ),
    );
  input.dataset.key = key;
  function validate() {
    if (key === "end") input.disabled = !!row.current;
    const message = input.validity.badInput
      ? "Confira o valor informado."
      : problem(row, descriptor);
    input.ariaInvalid = String(!!message);
    error.textContent = message;
    if (count)
      count.textContent =
        row.text.length + " caracteres · Sugestão de 300 a 600";
  }
  input.addEventListener("input", () => {
    row[key] = kind === "checkbox" ? input.checked : input.value;
    input
      .closest(".fields")
      .querySelectorAll("input,select,textarea")
      .forEach((c) => c.dispatchEvent(new Event("check")));
    if (type === "custom" && key === "title")
      group.closest(".section-box").querySelector(".title").textContent =
        row.title.trim() || schema.custom[0];
    schedule();
  });
  input.addEventListener("check", validate);
  validate();
  return box;
}
function fields(type, row) {
  const grid = el("div", "fields");
  for (const spec of schema[type][2]) grid.append(field(type, row, spec, grid));
  return grid;
}
function records(type, items) {
  const label = schema[type][3],
    box = el("div", "records " + type);
  const focus = (i) => "." + type + ' [data-item="' + i + '"] [data-key]';
  items.forEach((row, i) => {
    const item = el("div", "item");
    item.dataset.item = i;
    const line = el("div", "item-line");
    line.append(
      el("b", "", label[0].toUpperCase() + label.slice(1) + " " + (i + 1)),
      controls(
        items,
        i,
        (j) => refresh(focus(j)),
        label,
        async () => {
          if (
            filled(row) &&
            !(await ask(
              "Excluir registro?",
              "O registro será removido do currículo.",
              "Excluir",
            ))
          )
            return;
          items.splice(i, 1);
          refresh(
            items.length
              ? focus(Math.min(i, items.length - 1))
              : "." + type + " .add",
          );
          notify("Registro excluído.");
        },
      ),
    );
    item.append(line, fields(type, row));
    box.append(item);
  });
  box.append(
    button(
      "Adicionar " + label,
      "plus",
      () => {
        items.push(record(type));
        refresh(focus(items.length - 1));
      },
      "add",
      true,
    ),
  );
  return box;
}
function panel(s) {
  const body = el("div", "body");
  if (schema[s.type][3]) body.append(records(s.type, s.items));
  else body.append(fields(s.type, s.items[0]));
  if (s.type === "personal") {
    const more = el("details", "links");
    more.open = linksOpen;
    const title = el("summary");
    title.append(icon("link-2"), "Links e redes sociais", icon("chevron-down"));
    more.ontoggle = () => {
      if (more.isConnected) linksOpen = more.open;
    };
    const links = el("div", "fields");
    for (const f of [...body.firstChild.children].slice(6)) links.append(f);
    more.append(title, links, records("links", state.links));
    body.append(more);
  }
  return body;
}
function draw() {
  fieldId = 0;
  root.replaceChildren();
  $("#organize").ariaPressed = organizing;
  $("#organize").replaceChildren(
    icon(organizing ? "check" : "arrow-down-up"),
    organizing ? "Concluir" : "Organizar",
  );
  for (const [i, s] of state.sections.entries()) {
    const open = s === opened && !organizing;
    const box = el("div", "section-box" + (s.hidden ? " hidden-section" : ""));
    box.dataset.section = i;
    const top = el("div", "section-top");
    const toggle = el(organizing ? "div" : "button", "section-name");
    const symbol = el("span", "symbol");
    symbol.append(icon(schema[s.type][1]));
    toggle.append(symbol, el("span", "title", nameOf(s)));
    if (!organizing) {
      toggle.ariaExpanded = String(open);
      toggle.onclick = () => {
        opened = open ? null : s;
        draw();
        const next = root.children[i].querySelector(".section-name");
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: "nearest" });
        if (
          !open &&
          next.getBoundingClientRect().bottom > window.innerHeight - 180
        )
          next.scrollIntoView({ block: "start" });
      };
      if (s.hidden) toggle.append(icon("eye-off"));
      toggle.append(icon("chevron-down"));
    }
    top.append(toggle);
    if (organizing) {
      const remove =
        s.type === "custom"
          ? async () => {
              if (
                !(await ask(
                  "Excluir seção?",
                  "A seção personalizada e seu conteúdo serão removidos.",
                  "Excluir",
                ))
              )
                return;
              state.sections.splice(i, 1);
              if (opened === s) opened = null;
              refresh();
            }
          : null;
      top.append(
        visibility(s),
        controls(
          state.sections,
          i,
          (j) => refresh('[data-section="' + j + '"] .visibility'),
          "seção",
          remove,
        ),
      );
    }
    box.append(top);
    if (open) box.append(panel(s));
    root.append(box);
  }
}
export function resetEditor() {
  opened = state.sections.find((s) => s.type === "personal");
  organizing = false;
  linksOpen = false;
  draw();
  $("#editor").scrollTop = 0;
}
export function initEditor() {
  $("#organize").onclick = () => {
    organizing = !organizing;
    draw();
  };
  $("#custom").onclick = () => {
    opened = section("custom");
    state.sections.push(opened);
    organizing = false;
    refresh('[data-key="title"]');
  };
  resetEditor();
}
