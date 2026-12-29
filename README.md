# Resume Builder

Editor de currículos em português brasileiro com prévia A4 e exportação para PDF. O documento é composto em uma coluna, com texto selecionável, datas alinhadas à direita e seções que acompanham o conteúdo. O editor mede o espaço ocupado enquanto a pessoa escreve, para que ela identifique excessos antes de imprimir.

![Editor com dados fictícios e a primeira folha do currículo](docs/editor.png)

[Ver o PDF de demonstração](docs/demonstracao.pdf) · [Editar no celular](docs/mobile.png) · [Visualizar no celular](docs/previa.png)

## Como usar

1. O editor abre com um exemplo fictício. Para começar em branco, escolha **Mais opções → Limpar currículo**. Para recuperar um arquivo salvo, escolha **Importar dados**.
2. Abra uma seção para editar. Em **Informações pessoais**, passe o mouse ou use Tab para revelar o botão de visibilidade de um campo. No celular, o botão já fica visível. A área **Links e redes sociais** inclui links personalizados.
3. Use **Organizar** para ocultar, exibir ou mover seções e para excluir seções personalizadas. Dentro de uma seção, use as setas junto ao registro para mudar sua posição. Linhas iniciadas por hífen e espaço viram marcadores nas descrições.
4. A barra da prévia mostra a página visível e o percentual da altura útil ocupada. Use as setas para navegar, os controles de zoom para ampliar e o percentual do zoom para voltar a 100%. Em telas de até 820 px, alterne entre **Editar** e **Visualizar**.
5. Escolha **Salvar dados** antes de fechar ou recarregar a página. O JSON inclui registros, ordem, campos e seções ocultos, além do modo de zoom. A importação verifica o formato da versão 1 e aceita arquivos de até 5 MB.
6. Use **Exportar PDF → Abrir impressão** e siga as configurações abaixo.

Os formulários cobrem identificação, resumo, competências, experiências, projetos, formação, cursos, certificados, idiomas e seções personalizadas. As seções vazias ficam fora do documento. O editor sinaliza e-mails, endereços e datas inválidos. Links web válidos usam HTTP ou HTTPS.

## Execução local

O site usa HTML5, CSS Grid e Flexbox, módulos JavaScript ES e ícones SVG. Não há compilação, dependências de produção, servidor de aplicação ou banco de dados. Um servidor HTTP estático é suficiente para carregar os módulos.

Na pasta que contém `index.html`, com Python 3 instalado, execute

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Acesse [localhost:3000](http://localhost:3000/). No Windows, o comando equivalente pode começar com `py -m`. Como alternativa, sirva a pasta com o Live Server do VS Code. Abrir o `index.html` modular diretamente por duplo clique pode bloquear o carregamento dos módulos e dos SVGs.

## Publicação no GitHub Pages

1. Crie um repositório e envie o conteúdo desta pasta para a raiz da branch `main`. O arquivo `index.html` deve ficar na raiz.
2. Em **Settings → Pages**, selecione **Deploy from a branch**.
3. Selecione **main** e **/ (root)**. Clique em **Save**.
4. Aguarde a conclusão do fluxo de publicação. Abra o endereço exibido pelo GitHub e confira a prévia, a importação e a impressão.

Os recursos usam caminhos relativos, inclusive quando o projeto fica em um subdiretório do domínio. Revise os arquivos antes de publicar e mantenha cópias pessoais de JSON e PDF fora do repositório.

## Organização

| Caminho | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura semântica, navegação, diálogo e notificações |
| `assets/` | Fontes locais, marca, ícones e licenças |
| `css/app.css`, `editor.css`, `responsive.css` | Interface e comportamento responsivo |
| `css/resume.css`, `print.css` | Tipografia, medidas físicas e impressão |
| `js/app.js`, `ui.js` | Inicialização, ações e componentes compartilhados |
| `js/state.js`, `example.js` | Estado central, esquema dos campos e dados fictícios |
| `js/data.js` | Validação e leitura e escrita de JSON |
| `js/editor.js` | Formulários, visibilidade e ordenação |
| `js/document.js` | Construção dos blocos do currículo com APIs do DOM |
| `js/pagination.js`, `preview.js` | Medição, paginação, alertas e escala |
| `tests/` | Testes de navegador e verificação dos PDFs |
| `docs/` | Capturas e documento de demonstração |

## Como a paginação funciona

O documento usa papel de 210 × 297 mm, margens laterais de 21 mm, margens superior e inferior de 15 e 18 mm e Poppins de 9 pt no corpo. O nome usa 16 pt, os títulos de seção usam 12 pt e o cabeçalho das experiências usa 11 pt. O azul é `#0F294B` e as linhas divisórias usam `#737373`.

A cada edição, `requestAnimationFrame` agrupa as atualizações. Uma área temporária sem escala recebe o conteúdo e mede a altura disponível com `getBoundingClientRect()`. O cálculo se repete depois que `document.fonts.ready` resolve. O motor tenta encaixar cada registro inteiro, preserva o início de cada seção e pode distribuir descrições longas entre parágrafos e itens de lista. Para um parágrafo muito extenso, uma busca binária encontra o ponto de quebra que cabe no espaço disponível. A divisão usa `Range` para manter o texto e os links.

A segunda folha só aparece quando necessária. Se ainda houver excesso, o motor experimenta dois níveis de redução de espaçamento sem alterar a fonte. Se o limite continuar excedido, a interface identifica as seções afetadas e bloqueia o PDF. Todo o conteúdo permanece no estado e pode ser salvo em JSON. O zoom é aplicado às páginas já medidas e não modifica as quebras.

## Impressão e PDF

A aplicação chama `window.print()`. O navegador abre a impressão e o usuário escolhe o destino. Para reproduzir a demonstração, use **Salvar como PDF**, papel **A4**, orientação **retrato**, escala **100%**, margens **nenhuma** e cabeçalhos e rodapés desativados.

As regras `@page` e `@media print` removem os painéis, sombras e transformações. O PDF mantém texto pesquisável na ordem do documento. A preservação dos links, a interpretação por sistemas de recrutamento e detalhes de impressão dependem do navegador, do destino e do leitor. Os testes foram realizados em Chromium.

## Privacidade

A edição ocorre na memória da aba. Não há envio dos campos para servidores, telemetria, cookies ou armazenamento automático de rascunhos. A política de segurança bloqueia conexões programáticas. A abertura de um link no currículo leva ao site indicado. O JSON salvo é texto simples e contém também informações ocultas. Guarde-o em local privado. Para compartilhar o resultado, confira o PDF final.

## Testes

Com o site em execução, abra outro terminal na raiz do projeto. As dependências abaixo são opcionais e usadas apenas para testes. Para Python, prefira um ambiente virtual.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.cjs
python3 -m pip install pymupdf
python3 tests/pdf.py
```

A variável `URL` permite apontar a suíte para outro endereço. Para usar um navegador já instalado em Linux, execute, por exemplo, `CHROMIUM=/usr/bin/chromium node tests/browser.cjs`.

A suíte em Playwright cobre preenchimento, conteúdo vazio, uma e duas páginas, excesso, nomes e links extensos, 55 experiências, parágrafos e listas, edição de registros, reordenação, visibilidade, importação válida e inválida, restauração do JSON, limpeza, exemplo, validação, zoom e larguras de 320 a 1920 px. Verifica também o acionamento da impressão e os erros de console. Os PDFs são gerados pela impressão do Chromium em modo headless.

O teste em Python verifica contagem e dimensões, margens, texto extraível, fontes e anotações de links. Também compara os pixels impressos pelo desktop e pela tela móvel simulada. As saídas ficam em `test-results/`, ignorada pelo Git.

## Recursos de terceiros

- Inter e Poppins em WOFF2, distribuídas pelo Fontsource sob SIL Open Font License 1.1. Consulte as [licenças de Inter](assets/fonts/LICENSE-inter.txt) e [Poppins](assets/fonts/LICENSE-poppins.txt).
- Ícones [Lucide](https://lucide.dev/), com [licenças e atribuições locais](assets/icons/LICENSE.txt).
