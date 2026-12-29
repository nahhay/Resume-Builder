const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const results = path.resolve("test-results");
fs.mkdirSync(results, { recursive: true });

async function suite(browser) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const loc = (s) => page.locator(s);
  const click = async (s) => loc(s).first().click();
  const field = (k) => '[data-key="' + k + '"]';
  const fill = async (k, v) => loc(field(k)).first().fill(v);
  const settle = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
  const content = () => loc(".content").allTextContents();
  const panels = async (n) => {
    await settle();
    assert.equal(await loc(".sheet").count(), n);
  };
  const confirm = async () => {
    await click("#accept");
    await loc("dialog").waitFor({ state: "hidden" });
    await settle();
  };
  const clear = async () => {
    await click("#more");
    await click("[data-action=clear]");
    await confirm();
    await panels(1);
  };
  const section = async (i) => {
    await click('[data-section="' + i + '"] button.section-name');
  };
  const upload = async (data) =>
    loc("#file").setInputFiles({
      name: "arquivo.json",
      mimeType: "application/json",
      buffer: Buffer.from(data),
    });
  const save = async () => {
    const download = page.waitForEvent("download");
    await click("nav>[data-action=save]");
    return fs.readFileSync(await (await download).path(), "utf8");
  };
  const print = async (name) =>
    page.pdf({
      path: path.join(results, name + ".pdf"),
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
    });
  const bounds = async () =>
    assert.deepEqual(
      await page.evaluate(() =>
        [...document.querySelectorAll(".content")]
          .filter(
            (c) =>
              c.scrollHeight > c.clientHeight + 1 ||
              c.scrollWidth > c.clientWidth + 1 ||
              c.lastChild?.matches("h2"),
          )
          .map((c) => c.innerText.slice(-120)),
      ),
      [],
    );
  const log = (message) => console.log("OK", message);
  await page.goto(process.env.URL || "http://localhost:3000/");
  await page.evaluate(() => document.fonts.ready);
  await panels(2);
  await bounds();
  const original = await content();
  await click("#next");
  await settle();
  assert.equal(await loc("#pageCount").innerText(), "Página 2 de 2");
  await click("#prev");
  await click("#minus");
  await click("#minus");
  await print("duas");
  assert.deepEqual(await content(), original);
  await click("#plus");
  await click("#scale");
  await click("#fit");
  await click("#expand");
  await page.keyboard.press("Escape");
  for (const width of [1920, 1366, 1024, 821, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 820 });
    await settle();
    if (width <= 820) await click("#viewTab");
    await settle();
    assert.deepEqual(await content(), original);
    assert(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.querySelector("#viewport").scrollWidth <=
            document.querySelector("#viewport").clientWidth + 1,
      ),
      "Largura " + width,
    );
    if (width === 390) await print("movel");
    if (width <= 820) await click("#editTab");
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  log("Paginação inicial, navegação, zoom, PDF e sete larguras");
  await click("#more");
  await click("[data-action=clear]");
  await page.keyboard.press("Escape");
  await panels(2);
  await clear();
  assert.deepEqual(await content(), [""]);
  assert(await loc("#export").isDisabled());
  await section(3);
  await click(".jobs .add");
  await settle();
  assert.deepEqual(await content(), [""]);
  await section(0);
  await fill("name", "André Sé <img src=x> & Ção");
  await fill("role", "Engenheiro de software");
  await fill("email", "errado");
  assert.equal(await loc(field("email")).getAttribute("aria-invalid"), "true");
  await fill("email", "andre@example.org");
  await fill("city", "Recife");
  await fill("state", "PE");
  await fill("phone", "(81) 90000-0000");
  await click("summary");
  await fill("linkedin", "javascript:alert(1)");
  assert.equal(
    await loc(field("linkedin")).getAttribute("aria-invalid"),
    "true",
  );
  await settle();
  assert.equal(await loc(".sheet img,.sheet a[href^='javascript']").count(), 0);
  await fill("linkedin", "linkedin.com/in/exemplo");
  await fill("github", "github.com/exemplo");
  await fill("website", "https://example.org");
  await click(".records.links .add");
  await fill("label", "Blog");
  await fill("url", "example.org/blog");
  await click('[aria-label="Ocultar Telefone"]');
  await settle();
  assert(!(await content())[0].includes("90000"));
  await fill("name", "M".repeat(250));
  await fill("website", "https://example.org/" + "a".repeat(520));
  await settle();
  await bounds();
  await fill("name", "André Sé & Ção");
  await fill("website", "https://example.org");
  await section(1);
  await fill("text", "Um parágrafo.\nOutro parágrafo com acentuação.");
  await section(2);
  await click(".skills .add");
  await fill("name", "Linguagens");
  await fill("text", "JavaScript, SQL");
  await click(".skills .add");
  await loc(".skills .item").last().locator(field("name")).fill("Banco");
  await click(".skills .item:last-of-type [aria-label$='para cima']");
  assert.equal(await loc(field("name")).first().inputValue(), "Banco");
  await click(".skills .danger");
  await confirm();
  assert.equal(await loc(".skills .item").count(), 1);
  log(
    "Limpeza, cancelamento, formulário vazio, campos ocultos, validação, nomes e URLs longos, ordem e exclusão",
  );
  await section(3);
  await fill("role", "Engenheiro");
  await fill("company", "Empresa");
  await fill("start", "2024-02");
  await fill("end", "2022-01");
  assert.equal(await loc(field("end")).getAttribute("aria-invalid"), "true");
  await click(field("current"));
  assert(await loc(field("end")).isDisabled());
  await click(field("current"));
  await fill("end", "2025-11");
  await loc(field("mode")).selectOption("Remoto");
  await fill("location", "Recife");
  await fill("text", "- Cálculos\n- Testes");
  await fill("results", "Desempenho 10% melhor.");
  await section(4);
  await click(".projects .add");
  await fill("name", "Projeto A");
  await fill("text", "Descrição");
  await fill("stack", "Java");
  await fill("results", "Resultados");
  await fill("github", "github.com/exemplo/projeto");
  await fill("demo", "example.org/demo");
  await fill("date", "2024-06");
  await section(5);
  await click(".education .add");
  await fill("course", "Computação");
  await fill("school", "Instituto");
  await fill("degree", "Bacharelado");
  await loc(field("status")).selectOption("Concluído");
  await fill("start", "2018-01");
  await fill("expected", "2022-01");
  await fill("end", "2021-12");
  await fill("expected", "");
  await section(6);
  await click(".courses .add");
  await fill("name", "SQL");
  await fill("school", "Escola");
  await fill("hours", "20");
  await fill("year", "2023");
  await fill("url", "example.org/sql");
  await section(7);
  await click(".languages .add");
  await fill("name", "Português");
  await fill("level", "Nativo");
  await fill("text", "Redação técnica");
  await click("#custom");
  await fill("title", "Voluntariado");
  await fill("text", "Mentoria");
  await panels(1);
  await bounds();
  await print("uma");
  await click("#export");
  assert(await loc("dialog").isVisible());
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    window.print = () => (document.body.dataset.printed = "yes");
  });
  await click("#export");
  await confirm();
  await page.waitForSelector("body[data-printed=yes]");
  log(
    "Todas as categorias, datas inconsistentes, listas, seção personalizada e impressão de uma página",
  );
  await click("#organize");
  await click('[data-section="8"] .visibility');
  await click('[data-section="8"] [aria-label$="para cima"]');
  await settle();
  assert(!(await content())[0].includes("Mentoria"));
  await click("#plus");
  const saved = await save(),
    before = await content();
  assert.equal(JSON.parse(saved).sections[7].hidden, true);
  for (const invalid of [
    "{",
    "{}",
    '{"version":1,"sections":[null]}',
    saved.replace('"type": "personal"', '"type": "outra"'),
  ]) {
    await upload(invalid);
    await page.waitForTimeout(90);
    assert(await loc("#toast").isVisible());
    assert(!(await loc("dialog").isVisible()));
    assert.deepEqual(await content(), before);
  }
  await clear();
  await upload(saved);
  await page.waitForSelector('[data-section="8"]');
  await settle();
  assert.deepEqual(await content(), before);
  assert.deepEqual(JSON.parse(await save()), JSON.parse(saved));
  await click("#organize");
  await click('[data-section="7"] .visibility');
  await settle();
  assert((await content())[0].includes("Mentoria"));
  await click('[data-section="7"] .danger');
  await confirm();
  await click("#organize");
  log(
    "Importação inválida e restauração integral do JSON com ordem, ocultação e zoom",
  );
  await clear();
  await section(1);
  const phrase = "palavra ".repeat(950).trim();
  await fill("text", phrase);
  await panels(2);
  await bounds();
  assert.equal((await loc(".prose").allTextContents()).join(""), phrase);
  await fill("text", phrase.repeat(4));
  await panels(2);
  assert(await loc("#warning").isVisible());
  assert(await loc("#export").isDisabled());
  assert.equal(await loc("textarea").inputValue(), phrase.repeat(4));
  await fill("text", "Curto");
  await panels(1);
  assert(await loc("#export").isEnabled());
  const many = JSON.parse(saved);
  const jobs = many.sections.find((s) => s.type === "jobs");
  jobs.items = Array.from({ length: 55 }, (_, i) => ({
    ...jobs.items[0],
    company: "Empresa " + i,
  }));
  await upload(JSON.stringify(many));
  await confirm();
  await panels(2);
  assert(await loc("#export").isDisabled());
  assert.equal(
    JSON.parse(await save()).sections.find((s) => s.type === "jobs").items
      .length,
    55,
  );
  await click("nav>[data-action=example]");
  await confirm();
  await panels(2);
  assert.deepEqual(await content(), original);
  assert.deepEqual(errors, []);
  log(
    "Parágrafo longo sem perdas, excesso, 55 experiências, retorno a uma página, recarga do exemplo e console",
  );
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
  });
  try {
    await suite(browser);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
