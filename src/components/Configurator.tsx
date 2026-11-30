import { useCallback, useState } from "react";
import { BodyScene } from "./BodyScene";
import { Sidebar } from "./Sidebar";
import type { CameraFocus, TattooConfig } from "../types";
import { DEFAULT_SKIN, INK_COLORS } from "../types";

const FOCUS_ORDER: CameraFocus[] = ["torso", "back", "calf"];

const FOCUS_HINTS: Record<CameraFocus, string> = {
  torso: "Vista frontal · pecho",
  back: "Vista posterior · espalda",
  calf: "Detalle · pantorrilla",
};

const INITIAL: TattooConfig = {
  text: "Haz que todo desaparezca",
  size: 0.95,
  inkColor: INK_COLORS[0].value,
  gender: "man",
  focus: "torso",
  fontId: "orchid",
  skinTone: DEFAULT_SKIN.man,
};

interface ConfiguratorProps {
  onExit: () => void;
}

export function Configurator({ onExit }: ConfiguratorProps) {
  const [config, setConfig] = useState<TattooConfig>(INITIAL);
  const [step, setStep] = useState(0);

  const patch = useCallback((p: Partial<TattooConfig>) => {
    setConfig((c) => {
      const next = { ...c, ...p };
      // Sync default skin when switching gender if still on previous default
      if (p.gender && p.gender !== c.gender) {
        const wasDefault =
          c.skinTone === DEFAULT_SKIN.woman || c.skinTone === DEFAULT_SKIN.man;
        if (wasDefault) next.skinTone = DEFAULT_SKIN[p.gender];
      }
      return next;
    });
  }, []);

  const setFocus = (focus: CameraFocus) => {
    const idx = FOCUS_ORDER.indexOf(focus);
    setStep(idx);
    patch({ focus });
  };

  const handleBack = () => {
    if (step === 0) {
      onExit();
      return;
    }
    const next = step - 1;
    setStep(next);
    patch({ focus: FOCUS_ORDER[next] });
  };

  const handleNext = () => {
    if (step >= FOCUS_ORDER.length - 1) {
      onExit();
      return;
    }
    const next = step + 1;
    setStep(next);
    patch({ focus: FOCUS_ORDER[next] });
  };

  return (
    <div className="config">
      <header className="config__top">
        <p className="config__brand">THE INK EXPERIENCE</p>
        <button type="button" className="config__exit" onClick={onExit}>
          Cerrar
        </button>
      </header>

      <div className="config__stage">
        <div className="config__stage-label">
          <h2 className="config__heading">Míralo en el cuerpo</h2>
          <p className="config__sub">{FOCUS_HINTS[config.focus]}</p>
        </div>
        <BodyScene config={config} />
        <p className="config__hint">Arrastra para girar · cámara cinematográfica</p>
      </div>

      <Sidebar
        config={config}
        onChange={patch}
        onFocusChange={setFocus}
        onBack={handleBack}
        onNext={handleNext}
        isLastStep={step >= FOCUS_ORDER.length - 1}
      />
    </div>
  );
}
