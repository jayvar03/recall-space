export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border-soft">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-center sm:flex-row sm:text-left">
        <p className="text-[12px] text-text-faint">
          <span className="font-medium text-text-muted">Recall Space</span> &middot; conversations
          into structured intelligence.
        </p>
        <p className="text-[12px] text-text-faint">
          &copy; {new Date().getFullYear()} Recall Space &middot; All rights reserved
        </p>
      </div>
    </footer>
  );
}
