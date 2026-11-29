import { useState } from "react";
import { Hero } from "./components/Hero";
import { Configurator } from "./components/Configurator";

type View = "hero" | "config";

export default function App() {
  const [view, setView] = useState<View>("hero");

  if (view === "hero") {
    return <Hero onEnter={() => setView("config")} />;
  }

  return <Configurator onExit={() => setView("hero")} />;
}
