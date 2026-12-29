import { schema, types, state } from "./state.js";

export function urlFor(value) {
  const text = value.trim();
  if (!text || /\s/.test(text) || /^(?!https?:)[a-z][\w+.-]*:/i.test(text))
    return null;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text);
    if (
      url.hostname.includes(".") &&
      !url.username &&
      !url.password &&
      /^https?:$/.test(url.protocol)
    )
      return url.href;
  } catch {}
  return null;
}
export function problem(row, [key, , kind]) {
  const v = row[key];
  if (!v || typeof v !== "string" || !v.trim()) return "";
  if (kind === "url" && !urlFor(v)) return "Confira o endereço do link.";
  if (kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()))
    return "Informe um e-mail válido.";
  if (kind === "year" && !/^[1-9]\d{3}$/.test(v))
    return "Use quatro dígitos para o ano.";
  if (kind === "number" && !(Number(v) > 0 && Number.isFinite(Number(v))))
    return "Informe um número positivo.";
  if (kind === "month") {
    if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(v))
      return "Informe um mês e ano válidos.";
    if (
      ["end", "expected"].includes(key) &&
      !row.current &&
      row.start &&
      v < row.start
    )
      return "Data anterior ao início.";
  }
  return "";
}
export function invalidSections() {
  const result = new Set();
  function check(type, rows) {
    for (const row of rows) {
      for (const spec of schema[type][2]) {
        if (type === "personal" && state.omitted.includes(spec[0])) continue;
        if (problem(row, spec)) result.add(schema[type][0]);
      }
    }
  }
  for (const s of state.sections) {
    if (s.hidden) continue;
    check(s.type, s.items);
    if (s.type === "personal") check("links", state.links);
  }
  return [...result];
}
function validRows(type, rows) {
  const fields = schema[type][2];
  return (
    Array.isArray(rows) &&
    rows.every(
      (row) =>
        row &&
        Object.keys(row).length === fields.length &&
        fields.every(([key, , kind]) => {
          const v = row[key];
          if (kind === "checkbox") return typeof v === "boolean";
          return (
            typeof v === "string" &&
            (!Array.isArray(kind) || !v || kind.includes(v)) &&
            (kind !== "month" ||
              !v ||
              /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(v)) &&
            (!["number", "year"].includes(kind) ||
              !v ||
              /^-?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i.test(v))
          );
        }),
    )
  );
}
export async function readData(file) {
  if (file.size > 5 * 1024 * 1024) throw Error("O arquivo ultrapassa 5 MB.");
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw Error("Não foi possível ler o JSON. Verifique o arquivo.");
  }
  const { sections, links, version, omitted, zoom } = data || {};
  if (
    version !== 1 ||
    !Array.isArray(sections) ||
    !types.every(
      (type) => sections.filter((s) => s?.type === type).length === 1,
    ) ||
    !sections.every(
      (s) =>
        s &&
        [...types, "custom"].includes(s.type) &&
        typeof s.hidden === "boolean" &&
        validRows(s.type, s.items) &&
        (schema[s.type][3] || s.items.length === 1),
    ) ||
    !validRows("links", links) ||
    !Array.isArray(omitted) ||
    !omitted.every((k) => schema.personal[2].some(([key]) => key === k)) ||
    !(zoom === "fit" || (Number.isInteger(zoom) && zoom >= 20 && zoom <= 180))
  )
    throw Error(
      "Formato incompatível. Selecione um JSON salvo pelo Resume Builder.",
    );
  return {
    version,
    sections: sections.map(({ type, hidden, items }) => ({
      type,
      hidden,
      items,
    })),
    links,
    omitted,
    zoom,
  };
}
export function save() {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
  );
  link.download = "curriculo.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
