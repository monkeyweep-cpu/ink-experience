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
    <aside className="sidebar" aria-label="Controles del tatuaje">
      <div className="sidebar__font-preview" aria-label="Estilo Orchid">
        Orchid
      </div>

      <div className="sidebar__field">
        <span className="sidebar__label">Modelo</span>
        <div className="sidebar__toggle" role="group" aria-label="Género del modelo">
          {([
            ["woman", "Mujer"],
            ["man", "Hombre"],
          ] as [Gender, string][]).map(([g, label]) => (
            <button
              key={g}
              type="button"
              className={`toggle-btn${config.gender === g ? " is-active" : ""}`}
              onClick={() => onChange({ gender: g })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar__field">
        <label className="sidebar__label" htmlFor="tattoo-text">
          Texto
        </label>
        <input
          id="tattoo-text"
          type="text"
          className="sidebar__text-input"
          value={config.text}
          maxLength={24}
          placeholder="Tus palabras"
          onChange={(e) => onChange({ text: e.target.value })}
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      <div className="sidebar__field">
        <label className="sidebar__label" htmlFor="tattoo-size">
          Tamaño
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
        <span className="sidebar__label">Tinta</span>
        <div className="sidebar__swatches" role="listbox" aria-label="Color de tinta">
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
          Atrás
        </button>
        <button type="button" className="nav-btn nav-btn--primary" onClick={onNext}>
          Siguiente
        </button>
      </div>
    </aside>
  );
}
