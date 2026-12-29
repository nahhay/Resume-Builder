import { state, schema } from "./state.js";
import { urlFor, problem } from "./data.js";
import { element as el } from "./ui.js";

const months = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];
const date = (value) =>
  value ? months[Number(value.slice(5)) - 1] + " " + value.slice(0, 4) : "";
const join = (parts, sep = " | ") => parts.filter(Boolean).join(sep);
const clean = (row) =>
  Object.fromEntries(
    Object.entries(row).map(([k, v]) => [
      k,
      typeof v === "string" ? v.trim() : v,
    ]),
  );

function link(value, label = value, href = urlFor(value)) {
  const a = el(href ? "a" : "span", "", label);
  if (href) {
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}
function contact(row) {
  const items = [];
  const {
    name,
    role,
    phone,
    email,
    city,
    state: region,
    github,
    linkedin,
    website,
  } = row;
  if (name) items.push(el("h1", "name", name));
  if (role) items.push(el("p", "role", role));
  const address = join([city, region], ", ");
  const contacts = [];
  if (phone)
    contacts.push(link(phone, phone, "tel:" + phone.replace(/[^+\d]/g, "")));
  if (email)
    contacts.push(
      link(
        email,
        email,
        problem(row, ["email", "", "email"]) ? null : "mailto:" + email,
      ),
    );
  if (address) contacts.push(el("span", "", address));
  const profiles = [];
  for (const value of [github, linkedin, website])
    if (value) profiles.push(link(value, value.replace(/^https?:\/\//i, "")));
  for (const { url, label } of state.links.map(clean))
    if (url || label) profiles.push(link(url, label || url));
  for (const line of [contacts, profiles]) {
    if (!line.length) continue;
    const p = el("p", "contacts");
    line.forEach((c, i) => {
      if (i) p.append(" | ");
      p.append(c);
    });
    items.push(p);
  }
  return items;
}
function paragraphs(value, cls = "") {
  if (!value) return [];
  return value
    .split(/\n/)
    .filter((line) => line.trim())
    .map((line) => {
      const match = line.match(/^\s*[-*•]\s+(.+)/);
      return el("p", match ? "bullet" : cls, match ? match[1] : line);
    });
}
function heading(title, when, cls = "") {
  if (!title && !when) return [];
  const h = el("div", "entry-heading " + cls);
  h.append(el("strong", "", title));
  if (when) h.append(el("span", "dates", when));
  return [h];
}
function labeled(title, value, bullet = false, href = "") {
  if (!title && !value) return [];
  const p = el("p", bullet ? "bullet" : "skill");
  if (title) {
    const b = el("strong");
    b.append(href ? link(href, title) : title);
    p.append(b);
  }
  if (value) p.append(title ? (bullet ? " – " : ": ") : "", value);
  return [p];
}
function parts(type, r) {
  switch (type) {
    case "personal":
      return contact(r);
    case "summary":
    case "custom":
      return paragraphs(r.text, "prose");
    case "skills":
      return labeled(r.name, r.text);
    case "jobs": {
      const period = join(
        [date(r.start), r.current ? "Atual" : date(r.end)],
        " – ",
      );
      return [
        ...heading(
          join([r.role, r.company]),
          join([period, r.mode, r.location]),
        ),
        ...paragraphs(r.text),
        ...paragraphs(r.results),
      ];
    }
    case "projects": {
      const lines = [
        ...heading(r.name, date(r.date)),
        ...paragraphs(r.text),
        ...paragraphs(r.stack),
        ...paragraphs(r.results),
      ];
      for (const [label, value] of [
        ["GitHub", r.github],
        ["Demonstração", r.demo],
      ]) {
        if (!value) continue;
        const p = el("p");
        p.append(
          el("strong", "", label + ": "),
          link(value, value.replace(/^https?:\/\//i, "")),
        );
        lines.push(p);
      }
      return lines;
    }
    case "education": {
      const period = join(
        [
          date(r.start),
          date(r.end),
          r.expected && "Previsão de conclusão: " + date(r.expected),
        ],
        " – ",
      );
      const title = join([r.degree, r.course], " em ");
      const heads = heading(r.school, period, "academic");
      const text = join([title, r.status], " – ");
      if (text && heads.length)
        heads[0].firstChild.append(el("span", "course", text));
      else if (text) return [el("p", "", text)];
      return heads;
    }
    case "courses":
      return labeled(
        r.name || r.url,
        join(
          [join([r.school, r.hours && "(" + r.hours + "h)"], " "), r.year],
          " – ",
        ),
        true,
        r.url,
      );
    case "languages":
      return [
        el(
          "p",
          "bullet",
          join(
            [join([r.name, r.level && "(" + r.level + ")"], " "), r.text],
            " – ",
          ),
        ),
      ];
  }
}
const titles = { jobs: "Experiência", courses: "Cursos / Certificados" };
export function blocks() {
  const result = [];
  for (const section of state.sections) {
    if (section.hidden) continue;
    const { type, items } = section;
    let first = true;
    for (const row of items) {
      const r = clean(row);
      if (type === "personal") for (const k of state.omitted) r[k] = "";
      const nodes = parts(type, r).filter((n) => n.textContent.trim());
      if (!nodes.length) continue;
      const label =
        type === "custom"
          ? r.title || schema.custom[0]
          : titles[type] || schema[type][0];
      if (first && type !== "personal") nodes.unshift(el("h2", "", label));
      const gap = first
        ? "section"
        : { jobs: "job", projects: "project", education: "study" }[type] || "";
      result.push({ label, gap, nodes });
      first = false;
    }
  }
  return result;
}
