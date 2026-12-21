"use client";

export function MethodIllustration({ index }: { index: number }) {
  switch (index) {
    case 0:
      return <UnderstandSchematic />;
    case 1:
      return <PlanSchematic />;
    case 2:
      return <DesignSchematic />;
    case 3:
      return <BuildSchematic />;
    case 4:
      return <TestSchematic />;
    default:
      return <ImproveSchematic />;
  }
}

function UnderstandSchematic() {
  return (
    <div className="m-canvas" aria-hidden="true">
      <div className="m-stack">
        <div className="m-row">
          <span className="m-row__ico" />
          <span className="m-bar m-bar--sm" />
        </div>
        <div className="m-row m-row--active">
          <span className="m-row__ico m-row__ico--accent" />
          <span className="m-bar m-bar--md m-bar--strong" />
          <span className="m-dot m-dot--accent" />
        </div>
        <div className="m-row">
          <span className="m-row__ico" />
          <span className="m-bar m-bar--xs" />
        </div>
      </div>
    </div>
  );
}

function PlanSchematic() {
  return (
    <div className="m-canvas" aria-hidden="true">
      <div className="m-window m-window--compact">
        <div className="m-window__head">
          <span className="m-win-label">FLOW 02</span>
          <span className="m-dot m-dot--muted" />
        </div>
        <div className="m-flow-lines">
          <span className="m-bar m-bar--accent m-bar--xs" />
          <span className="m-bar m-bar--lg" />
          <span className="m-bar m-bar--md" />
        </div>
        <div className="m-chip-chain">
          <span className="m-chip">P0</span>
          <i className="m-link" />
          <span className="m-chip m-chip--accent">Spec</span>
          <i className="m-link" />
          <span className="m-chip">Flow</span>
        </div>
      </div>
    </div>
  );
}

function DesignSchematic() {
  return (
    <div className="m-canvas" aria-hidden="true">
      <div className="m-window">
        <div className="m-window__head">
          <span className="m-traffic">
            <i className="is-accent" />
            <i />
            <i />
          </span>
          <span className="m-win-label">SYSTEM 03</span>
        </div>
        <div className="m-wire-body">
          <div className="m-wire-side">
            <span className="m-bar m-bar--full" />
            <span className="m-bar m-bar--xs" />
            <span className="m-bar m-bar--sm" />
          </div>
          <div className="m-wire-main">
            <div className="m-wire-hero" />
            <div className="m-wire-cards">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
        <div className="m-window__foot">
          <div className="m-swatches">
            <i style={{ background: "var(--primary)" }} />
            <i style={{ background: "var(--frontend)" }} />
            <i style={{ background: "var(--design)" }} />
            <i style={{ background: "var(--game)" }} />
          </div>
          <span className="m-foot-tag">tokens.ui</span>
        </div>
      </div>
    </div>
  );
}

function BuildSchematic() {
  return (
    <div className="m-canvas" aria-hidden="true">
      <div className="m-window">
        <div className="m-window__head">
          <span className="m-traffic">
            <i className="is-accent" />
            <i />
            <i />
          </span>
          <span className="m-win-label">BUILD 04</span>
        </div>
        <div className="m-code">
          <div className="m-code__line">
            <span className="m-bar m-bar--accent m-bar--sm" />
            <span className="m-bar m-bar--md" />
          </div>
          <div className="m-code__line m-code__line--indent">
            <span className="m-bar m-bar--lg m-bar--strong" />
          </div>
          <div className="m-code__line m-code__line--indent">
            <span className="m-bar m-bar--xs" />
            <span className="m-caret" />
          </div>
        </div>
        <div className="m-window__foot">
          <span className="m-foot-code">&lt;/&gt; /app/build.tsx</span>
          <span className="m-dot m-dot--accent m-dot--halo" />
        </div>
      </div>
    </div>
  );
}

function TestSchematic() {
  return (
    <div className="m-canvas" aria-hidden="true">
      <div className="m-window m-window--compact">
        <div className="m-window__head">
          <span className="m-win-label">QA 05</span>
          <span className="m-pill-ok">
            <i /> PASS
          </span>
        </div>
        <div className="m-checks">
          <div className="m-check-row">
            <span className="m-check-dot" />
            <span className="m-bar m-bar--md" />
            <span className="m-check-tag">UI</span>
          </div>
          <div className="m-check-row is-focus">
            <span className="m-check-dot is-ok" />
            <span className="m-bar m-bar--lg m-bar--strong" />
            <span className="m-check-tag is-ok">UX</span>
          </div>
          <div className="m-check-row">
            <span className="m-check-dot is-ok" />
            <span className="m-bar m-bar--sm" />
            <span className="m-check-tag">A11Y</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImproveSchematic() {
  return (
    <div className="m-canvas" aria-hidden="true">
      <span className="m-bin m-bin--top">0 1 0 · 1 1 0 · 1</span>
      <div className="m-iter-card">
        <span className="m-iter-badge">v2</span>
        <div className="m-iter-bars">
          <span className="m-bar m-bar--md m-bar--strong" />
          <span className="m-bar m-bar--sm m-bar--accent" />
        </div>
        <span className="m-iter-plus">+</span>
      </div>
      <span className="m-bin m-bin--bot">1 1 0 · 0 1 0 · 1</span>
    </div>
  );
}
