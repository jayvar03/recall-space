// Small, dependency-free markdown renderer for LLM output: bold, italic,
// numbered/bulleted lists, and light headers. Input is escaped before any
// tags are inserted, so raw HTML in the model's output can't leak through.

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderInline(text) {
  let out = text;
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__(.+?)__/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*(?!\*)([^*]+?)\*(?!\*)/g, "$1<em>$2</em>");
  return out;
}

export default function Markdown({ content, className = "" }) {
  if (!content) return null;

  const lines = content.split("\n");
  const html = [];
  let listBuffer = [];
  let listType = null;

  function flushList() {
    if (listBuffer.length) {
      const tag = listType === "ol" ? "ol" : "ul";
      const cls = listType === "ol" ? "list-decimal" : "list-disc";
      html.push(`<${tag} class="${cls} ml-5 space-y-1.5 marker:text-text-faint">${listBuffer.join("")}</${tag}>`);
      listBuffer = [];
      listType = null;
    }
  }

  lines.forEach((rawLine) => {
    const line = escapeHtml(rawLine);
    const trimmed = line.trim();

    if (!trimmed) {
      flushList();
      return;
    }

    const headerMatch = trimmed.match(/^#{1,6}\s+(.*)/);
    const olMatch = trimmed.match(/^(\d+)[.)]\s+(.*)/);
    const ulMatch = trimmed.match(/^[-*]\s+(.*)/);

    if (headerMatch) {
      flushList();
      html.push(
        `<div class="mb-1 mt-3 text-[11px] font-semibold uppercase tracking-widest text-text-faint first:mt-0">${renderInline(
          headerMatch[1]
        )}</div>`
      );
    } else if (olMatch) {
      if (listType !== "ol") flushList();
      listType = "ol";
      listBuffer.push(`<li>${renderInline(olMatch[2])}</li>`);
    } else if (ulMatch) {
      if (listType !== "ul") flushList();
      listType = "ul";
      listBuffer.push(`<li>${renderInline(ulMatch[1])}</li>`);
    } else {
      flushList();
      html.push(`<p>${renderInline(trimmed)}</p>`);
    }
  });
  flushList();

  return (
    <div
      className={`space-y-2 text-[14px] leading-relaxed text-text-primary [&_strong]:font-semibold [&_strong]:text-text-primary [&_em]:italic [&_em]:text-text-muted ${className}`}
      dangerouslySetInnerHTML={{ __html: html.join("") }}
    />
  );
}
