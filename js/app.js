import { $, icon, ask, notify } from "./ui.js";
import { example } from "./example.js";
import { create, replace, hasContent } from "./state.js";
import { initPreview, render, printable } from "./preview.js";
import { initEditor, resetEditor } from "./editor.js";
import { readData, save, invalidSections } from "./data.js";

for (const b of document.querySelectorAll("[data-icon]")) {
  b.prepend(icon(b.dataset.icon));
  if (b.ariaLabel) b.title = b.ariaLabel;
}
replace(example());
initEditor();
initPreview();

const menu = $("#options"),
  more = $("#more"),
  file = $("#file");
function toggleMenu(open) {
  menu.hidden = !open;
  more.ariaExpanded = open;
  if (open) menu.querySelector("button:last-child").focus();
}
more.onclick = () => toggleMenu(menu.hidden);
document.addEventListener("click", (e) => {
  if (!more.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !menu.hidden) {
    toggleMenu(false);
    more.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest(".more")) toggleMenu(false);
});
async function load(data, title, action, message) {
  if (
    hasContent() &&
    !(await ask(
      title,
      "Os dados atuais serão substituídos. Salve uma cópia em JSON se quiser recuperá-los depois.",
      action,
    ))
  )
    return;
  replace(data);
  resetEditor();
  render();
  $("#viewport").scrollTo(0, 0);
  notify(message);
}
file.onchange = async () => {
  const selected = file.files[0];
  file.value = "";
  if (!selected) return;
  try {
    await load(
      await readData(selected),
      "Importar currículo?",
      "Importar",
      "Dados importados.",
    );
  } catch (error) {
    notify(error.message);
  }
};
for (const b of document.querySelectorAll("[data-action]")) {
  b.onclick = () => {
    if (menu.contains(b)) more.focus();
    switch (b.dataset.action) {
      case "example":
        return load(
          example(),
          "Carregar exemplo?",
          "Carregar",
          "Exemplo fictício carregado.",
        );
      case "clear":
        return load(
          create(),
          "Limpar currículo?",
          "Limpar",
          "Currículo limpo.",
        );
      case "import":
        return file.click();
      case "save":
        save();
        notify("Arquivo JSON preparado para download.");
    }
  };
}
$("#export").onclick = async () => {
  const issues = invalidSections();
  const hint = issues.length
    ? "Confira os campos sinalizados em " +
      issues.join(", ") +
      " antes de imprimir. "
    : "";
  if (
    !(await ask(
      "Exportar PDF",
      hint +
        "Na janela de impressão, selecione “Salvar como PDF”, papel A4 e escala de 100%. Desative os cabeçalhos e rodapés e selecione “Nenhuma” em margens.",
      "Abrir impressão",
      false,
    ))
  )
    return;
  await document.fonts.ready;
  render();
  if (printable()) window.print();
};
window.addEventListener("beforeprint", render);
