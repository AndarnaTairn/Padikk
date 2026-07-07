import logo from "../../../assets/logo.png";

function TopBar() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">

        <div className="flex items-center gap-3">

          <img
            src={logo}
            alt="Padikk Logo"
            className="h-10 w-10"
          />

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">
              Study Journey
            </p>

            <h1 className="text-lg font-display font-bold text-text-primary">
              Padikk
            </h1>
          </div>

        </div>

        <div className="rounded-full border border-primary/20 bg-primary-light px-3 py-1 text-[11px] font-semibold text-primary">
          Daily Focus
        </div>

      </div>
    </header>
  );
}

export default TopBar;