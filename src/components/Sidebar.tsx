import type { CameraFocus, FontId, Gender, TattooConfig } from "../types";
import { FONT_STYLES, INK_COLORS, SKIN_SWATCHES } from "../types";

const ZONES: { id: CameraFocus; label: string }[] = [
  { id: "torso", label: "Torso" },
  { id: "back", label: "Espalda" },
  { id: "calf", label: "Pantorrilla" },
];

interface SidebarProps {
  config: TattooConfig;
  onChange: (patch: Partial<TattooConfig>) => void;
  onFocusChange: (focus: CameraFocus) => void;
  onBack: () => void;
  onNext: () => void;
  isLastStep: boolean;
}

export function Sidebar({
  config,
  onChange,
  onFocusChange,
  onBack,
  onNext,
  isLastStep,
}: SidebarProps) {
  const sizePct = ((config.size - 0.35) / (1.6 - 0.35)) * 100;
  const fontIndex = Math.max(
    0,
    FONT_STYLES.findIndex((f) => f.id === config.fontId),
  );
  const font = FONT_STYLES[fontIndex] ?? FONT_STYLES[0];

  const cycleFont = (dir: -1 | 1) => {
    const next = (fontIndex + dir + FONT_STYLES.length) % FONT_STYLES.length;
    onChange({ fontId: FONT_STYLES[next].id as FontId });
  };

  return (
    <aside className="sidebar" aria-label="Controles del tatuaje">
      {/* Fuente con ciclo prev/next — referencia Orquídea */}
      <div className="sidebar__intro">
        <div className="sidebar__font-cycle">
          <button
            type="button"
            className="sidebar__font-arrow"
            onClick={() => cycleFont(-1)}
            aria-label="Fuente anterior"
          >
            ‹
          </button>
          <div className="sidebar__font-center">
            <div
              className="sidebar__font-preview"
              style={{ fontFamily: font.css }}
              aria-hidden
            >
              {config.text.trim() || "Orquídea"}
            </div>
            <p className="sidebar__style-name">{font.label}</p>
          </div>
          <button
            type="button"
            className="sidebar__font-arrow"
            onClick={() => cycleFont(1)}
            aria-label="Fuente siguiente"
          >
            ›
          </button>
        </div>
      </div>

      <div className="sidebar__field">
        <span className="sidebar__label">Zona</span>
        <div className="sidebar__zones" role="group" aria-label="Zona del cuerpo">
          {ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              className={`zone-btn${config.focus === z.id ? " is-active" : ""}`}
              onClick={() => onFocusChange(z.id)}
            >
              {z.label}
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar__field">
        <div className="sidebar__label-row">
          <label className="sidebar__label" htmlFor="tattoo-size">
            Tamaño
          </label>
          <span className="sidebar__value">{Math.round(config.size * 100)}%</span>
        </div>
        <input
          id="tattoo-size"
          type="range"
          min={0.35}
          max={1.6}
          step={0.01}
          value={config.size}
          style={{ ["--range-pct" as string]: `${sizePct}%` }}
          onChange={(e) => onChange({ size: Number(e.target.value) })}
          aria-valuemin={0.35}
          aria-valuemax={1.6}
          aria-valuenow={config.size}
        />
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
          maxLength={32}
          placeholder="Haz que todo desaparezca"
          onChange={(e) => onChange({ text: e.target.value })}
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      <div className="sidebar__field">
        <span className="sidebar__label">Tono de piel</span>
        <div className="sidebar__swatches" role="listbox" aria-label="Tono de piel">
          {SKIN_SWATCHES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="option"
              aria-selected={config.skinTone === c.value}
              aria-label={c.label}
              className={`swatch swatch--skin${config.skinTone === c.value ? " is-active" : ""}`}
              style={{ background: c.value }}
              onClick={() => onChange({ skinTone: c.value })}
            />
          ))}
        </div>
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
              onClick={() => {
                onChange({ gender: g });
                onFocusChange("torso");
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar__nav">
        <button type="button" className="nav-btn" onClick={onBack}>
          Atrás
        </button>
        <button type="button" className="nav-btn nav-btn--primary" onClick={onNext}>
          {isLastStep ? "Listo" : "Siguiente"}
        </button>
      </div>
    </aside>
  );
}
