import type { Gender, TattooConfig } from "../types";
import { INK_COLORS } from "../types";

interface SidebarProps {
  config: TattooConfig;
  onChange: (patch: Partial<TattooConfig>) => void;
  onBack: () => void;
  onNext: () => void;
  canGoBack: boolean;
}

export function Sidebar({
  config,
  onChange,
  onBack,
  onNext,
  canGoBack,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Tattoo controls">
      <div className="sidebar__font-preview" aria-label="Style Orchid">
        Orchid
      </div>

      <div className="sidebar__field">
        <span className="sidebar__label">Model</span>
        <div className="sidebar__toggle" role="group" aria-label="Model gender">
          {(["woman", "man"] as Gender[]).map((g) => (
            <button
              key={g}
              type="button"
              className={`toggle-btn${config.gender === g ? " is-active" : ""}`}
              onClick={() => onChange({ gender: g })}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar__field">
        <label className="sidebar__label" htmlFor="tattoo-text">
          Text
        </label>
        <input
          id="tattoo-text"
          type="text"
          className="sidebar__text-input"
          value={config.text}
          maxLength={24}
          placeholder="Your words"
          onChange={(e) => onChange({ text: e.target.value })}
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      <div className="sidebar__field">
        <label className="sidebar__label" htmlFor="tattoo-size">
          Size
        </label>
        <input
          id="tattoo-size"
          type="range"
          min={0.35}
          max={1.6}
          step={0.01}
          value={config.size}
          onChange={(e) => onChange({ size: Number(e.target.value) })}
          aria-valuemin={0.35}
          aria-valuemax={1.6}
          aria-valuenow={config.size}
        />
      </div>

      <div className="sidebar__field">
        <span className="sidebar__label">Ink</span>
        <div className="sidebar__swatches" role="listbox" aria-label="Ink color">
          {INK_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="option"
              aria-selected={config.inkColor === c.value}
              aria-label={c.label}
              className={`swatch${config.inkColor === c.value ? " is-active" : ""}`}
              style={{ background: c.value }}
              onClick={() => onChange({ inkColor: c.value })}
            />
          ))}
        </div>
      </div>

      <div className="sidebar__nav">
        <button
          type="button"
          className="nav-btn"
          onClick={onBack}
          disabled={!canGoBack}
        >
          Back
        </button>
        <button type="button" className="nav-btn nav-btn--primary" onClick={onNext}>
          Next
        </button>
      </div>
    </aside>
  );
}
