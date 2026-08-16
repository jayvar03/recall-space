import Markdown from "./Markdown.jsx";

export default function TextBlock({ title, content }) {
  return (
    <div className="glass-panel rounded-2xl p-6">
      {title && (
        <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-widest text-text-faint">{title}</h3>
      )}
      <Markdown content={content} />
    </div>
  );
}
