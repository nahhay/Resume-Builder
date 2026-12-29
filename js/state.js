export const schema = {
  personal: [
    "Informações pessoais",
    "user-round",
    [
      ["name", "Nome completo", "text", "wide"],
      ["role", "Título profissional", "text", "wide"],
      ["email", "E-mail", "email"],
      ["phone", "Telefone", "tel"],
      ["city", "Cidade"],
      ["state", "Estado"],
      ["linkedin", "LinkedIn", "url", "wide"],
      ["github", "GitHub", "url", "wide"],
      ["website", "Portfólio", "url", "wide"],
    ],
  ],
  summary: [
    "Resumo profissional",
    "align-left",
    [["text", "Resumo", "textarea", "wide"]],
  ],
  skills: [
    "Competências técnicas",
    "code-xml",
    [
      ["name", "Categoria", "text", "wide"],
      ["text", "Tecnologias", "textarea", "wide"],
    ],
    "categoria",
  ],
  jobs: [
    "Experiência profissional",
    "briefcase-business",
    [
      ["role", "Cargo", "text", "wide"],
      ["company", "Empresa", "text", "wide"],
      ["start", "Início", "month"],
      ["end", "Término", "month"],
      ["current", "Trabalho atualmente aqui", "checkbox", "wide"],
      ["mode", "Modalidade", ["Presencial", "Remoto", "Híbrido"]],
      ["location", "Localização"],
      ["text", "Atividades", "textarea", "wide"],
      ["results", "Resultados e responsabilidades", "textarea", "wide"],
    ],
    "experiência",
  ],
  projects: [
    "Projetos e resultados",
    "folder-kanban",
    [
      ["name", "Nome do projeto", "text", "wide"],
      ["text", "Descrição", "textarea", "wide"],
      ["stack", "Tecnologias", "text", "wide"],
      ["results", "Resultados", "textarea", "wide"],
      ["github", "GitHub", "url"],
      ["demo", "Demonstração", "url"],
      ["date", "Data", "month"],
    ],
    "projeto",
  ],
  education: [
    "Formação acadêmica",
    "graduation-cap",
    [
      ["course", "Curso", "text", "wide"],
      ["school", "Instituição", "text", "wide"],
      ["degree", "Grau acadêmico"],
      [
        "status",
        "Situação",
        ["Em andamento", "Concluído", "Trancado", "Interrompido"],
      ],
      ["start", "Início", "month"],
      ["end", "Conclusão", "month"],
      ["expected", "Previsão de conclusão", "month", "wide"],
    ],
    "formação",
  ],
  courses: [
    "Cursos e certificados",
    "award",
    [
      ["name", "Nome do curso", "text", "wide"],
      ["school", "Instituição", "text", "wide"],
      ["hours", "Carga horária (h)", "number"],
      ["year", "Ano", "year"],
      ["url", "Credencial", "url", "wide"],
    ],
    "curso",
  ],
  languages: [
    "Idiomas",
    "languages",
    [
      ["name", "Idioma"],
      ["level", "Nível"],
      ["text", "Descrição", "textarea", "wide"],
    ],
    "idioma",
  ],
  custom: [
    "Seção personalizada",
    "panel-top",
    [
      ["title", "Título da seção", "text", "wide"],
      ["text", "Conteúdo", "textarea", "wide"],
    ],
  ],
  links: [
    "Outros links",
    "link-2",
    [
      ["label", "Rótulo"],
      ["url", "Endereço", "url"],
    ],
    "link",
  ],
};
export const types = Object.keys(schema).filter(
  (t) => !["custom", "links"].includes(t),
);
export const record = (type, data = {}) =>
  Object.fromEntries(
    schema[type][2].map(([key, , kind]) => [
      key,
      data[key] ?? (kind === "checkbox" ? false : ""),
    ]),
  );
export function section(type, rows = []) {
  const items = rows.map((r) => record(type, r));
  if (!items.length && !schema[type][3]) items.push(record(type));
  return { type, hidden: false, items };
}
export function create(data = {}) {
  return {
    version: 1,
    sections: types.map((t) => section(t, data[t])),
    links: (data.links || []).map((r) => record("links", r)),
    omitted: [],
    zoom: "fit",
  };
}
export const state = create();
export function filled(row) {
  return Object.values(row).some((v) => v === true || String(v).trim());
}
export function hasContent() {
  return (
    state.links.some(filled) ||
    state.sections.some((s) => s.items.some(filled) || s.type === "custom")
  );
}
export function replace(next) {
  Object.assign(state, next);
}
export function move(array, index, delta) {
  if (index + delta >= 0 && index + delta < array.length)
    array.splice(index + delta, 0, ...array.splice(index, 1));
}
