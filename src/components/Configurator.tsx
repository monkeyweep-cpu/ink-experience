import { useCallback, useState } from "react";
import { BodyScene } from "./BodyScene";
import { Sidebar } from "./Sidebar";
import type { CameraFocus, TattooConfig } from "../types";
import { INK_COLORS } from "../types";

const FOCUS_ORDER: CameraFocus[] = ["torso", "back", "calf"];

const FOCUS_LABELS: Record<CameraFocus, string> = {
  torso: "Torso",
  back: "Espalda",
  calf: "Pantorrilla",
};

const INITIAL: TattooConfig = {
  text: "Pura Vida",
  size: 0.9,
  inkColor: INK_COLORS[0].value,
  gender: "woman",
  focus: "torso",
};

interface ConfiguratorProps {
  onExit: () => void;
}

export function Configurator({ onExit }: ConfiguratorProps) {
  const [config, setConfig] = useState<TattooConfig>(INITIAL);
  const [step, setStep] = useState(0);

  const patch = useCallback((p: Partial<TattooConfig>) => {
    setConfig((c) => ({ ...c, ...p }));
  }, []);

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
    const next = Math.min(FOCUS_ORDER.length - 1, step + 1);
    setStep(next);
    patch({ focus: FOCUS_ORDER[next] });
  };

  return (
    <div className="config">
      <div className="config__stage">
        <h2 className="config__heading">Véalo en el cuerpo</h2>
        <div className="config__focus" role="group" aria-label="Enfoque de cámara">
          {FOCUS_ORDER.map((f) => (
            <button
              key={f}
              type="button"
              className={`focus-btn${config.focus === f ? " is-active" : ""}`}
              onClick={() => {
                setStep(FOCUS_ORDER.indexOf(f));
                patch({ focus: f });
              }}
            >
              {FOCUS_LABELS[f]}
            </button>
          ))}
        </div>
        <BodyScene config={config} />
      </div>
      <Sidebar
        config={config}
        onChange={patch}
        onBack={handleBack}
        onNext={handleNext}
        canGoBack
      />
    </div>
  );
}
