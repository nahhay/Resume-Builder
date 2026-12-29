import { element as el } from "./ui.js";
import { blocks } from "./document.js";

// A medição acontece sem transformações, mesmo na aba móvel de edição.
function newPage(container, tight) {
  const paper = el("article", "sheet");
  paper.dataset.tight = tight;
  const body = el("div", "content");
  paper.append(body);
  container.append(paper);
  return body;
}
function remaining(body) {
  const bottom =
    body.lastElementChild?.getBoundingClientRect().bottom ??
    body.getBoundingClientRect().top;
  return body.getBoundingClientRect().bottom - bottom;
}
const fits = (body) => remaining(body) >= 1;

function fragment(node, position, tail) {
  const range = document.createRange();
  range.selectNodeContents(node);
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode;
    if (position <= t.length) {
      if (tail) range.setStart(t, position);
      else range.setEnd(t, position);
      break;
    }
    position -= t.length;
  }
  const result = node.cloneNode(false);
  if (tail) result.classList.add("continued");
  result.append(range.cloneContents());
  return result;
}
function split(body, node) {
  const text = node.textContent;
  let low = 0,
    high = text.length;
  while (low + 1 < high) {
    const mid = Math.floor((low + high) / 2);
    const test = fragment(node, mid, false);
    body.append(test);
    if (fits(body)) low = mid;
    else high = mid;
    test.remove();
  }
  if (!low) return null;
  const boundary = text.slice(0, low).search(/\S*$/);
  if (boundary > low - 60 && boundary > low / 2) low = boundary;
  if (/[\uD800-\uDBFF]/.test(text[low - 1])) low--;
  if (!low) return null;
  body.append(fragment(node, low, false));
  return fragment(node, low, true);
}
function needsFreshPage(page, nodes) {
  let lead = 0;
  if (nodes[lead].matches("h2")) lead++;
  if (nodes[lead]?.matches(".entry-heading") && nodes[lead + 1]) lead++;
  const first = nodes[lead];
  const last = nodes.at(-1);
  const top = nodes[0].getBoundingClientRect().top;
  const height = last.getBoundingClientRect().bottom - top;
  if (height < page.clientHeight * 0.38) return true;
  const firstRect = first.getBoundingClientRect();
  const minHeight =
    first.matches("p,.name") && firstRect.height > page.clientHeight * 0.38
      ? 54
      : firstRect.height;
  return firstRect.top + minHeight > page.getBoundingClientRect().bottom - 1;
}
function layout(container, tight) {
  container.replaceChildren();
  const list = blocks();
  let page = newPage(container, tight);
  function advance() {
    if (container.childElementCount === 2) return false;
    page = newPage(container, tight);
    return true;
  }
  for (let i = 0; i < list.length; i++) {
    const { nodes, gap } = list[i];
    const overflow = () => ({
      extra: [...new Set(list.slice(i).map((b) => b.label))],
      empty: false,
    });
    if (gap) nodes[0].classList.add(gap);
    const used = page.childElementCount;
    page.append(...nodes);
    if (fits(page)) continue;
    const carry = used && needsFreshPage(page, nodes);
    nodes.forEach((n) => n.remove());
    if (carry && !advance()) return overflow();
    if (carry) {
      page.append(...nodes);
      if (fits(page)) continue;
      nodes.forEach((n) => n.remove());
    }
    for (let j = 0; j < nodes.length; j++) {
      const node = nodes[j];
      const hadContent = !!page.firstChild;
      page.append(node);
      if (fits(page)) continue;
      const tall = node.offsetHeight > page.clientHeight * 0.38;
      node.remove();
      if (tall && node.matches("p,.name") && remaining(page) > 36) {
        const rest = split(page, node);
        if (rest) {
          if (!advance()) return overflow();
          nodes.splice(j + 1, 0, rest);
          continue;
        }
      }
      if (page.lastElementChild?.matches("h2")) {
        page.lastElementChild.remove();
        return overflow();
      }
      if (!hadContent || !advance()) return overflow();
      j--;
    }
  }
  return { extra: [], empty: !list.length };
}
export function paginate(container) {
  let result;
  for (let level = 0; level <= 2; level++) {
    result = layout(container, level);
    if (!result.extra.length) break;
  }
  result.usage = [...container.children].map((sheet) => {
    const body = sheet.firstElementChild;
    return Math.round(
      (1 - remaining(body) / body.getBoundingClientRect().height) * 100,
    );
  });
  return result;
}
