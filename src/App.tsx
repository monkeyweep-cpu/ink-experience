import { useEffect, useState } from "react";
import { Marketing } from "./components/Marketing";
import { Configurator } from "./components/Configurator";

type View = "site" | "config";

export default function App() {
  const [view, setView] = useState<View>("site");

  useEffect(() => {
    document.body.style.overflow = view === "config" ? "hidden" : "";
    document.documentElement.style.overflow = view === "config" ? "hidden" : "";
    if (view === "site") {
      // restore scroll after leaving fullscreen configurator
      requestAnimationFrame(() => window.scrollTo(0, 0));
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [view]);

  if (view === "config") {
    return (
      <div className="config-shell">
        <Configurator onExit={() => setView("site")} />
      </div>
    );
  }

  return <Marketing onExperience={() => setView("config")} />;
}
