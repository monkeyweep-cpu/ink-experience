import { lazy, Suspense, useEffect, useState, startTransition } from "react";
import { Marketing } from "./components/Marketing";

const Configurator = lazy(() =>
  import("./components/Configurator").then((m) => ({ default: m.Configurator })),
);

type View = "site" | "config";

function ConfigFallback() {
  return (
    <div className="config-fallback" role="status">
      <p className="config-fallback__brand">THE INK EXPERIENCE</p>
      <p className="config-fallback__msg">Cargando experiencia…</p>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<View>("site");

  useEffect(() => {
    document.body.style.overflow = view === "config" ? "hidden" : "";
    document.documentElement.style.overflow = view === "config" ? "hidden" : "";
    if (view === "site") {
      requestAnimationFrame(() => window.scrollTo(0, 0));
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [view]);

  // Warm the configurator chunk after first paint so open feels instant
  useEffect(() => {
    const id = window.setTimeout(() => {
      void import("./components/Configurator");
    }, 1200);
    return () => window.clearTimeout(id);
  }, []);

  if (view === "config") {
    return (
      <div className="config-shell">
        <Suspense fallback={<ConfigFallback />}>
          <Configurator
            onExit={() => startTransition(() => setView("site"))}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <Marketing
      onExperience={() => startTransition(() => setView("config"))}
    />
  );
}
