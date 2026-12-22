"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useThemeStore } from "@/lib/store";

// Canvas-only library: load it in the browser, never during server render.
const Snowfall = dynamic(() => import("react-snowfall"), { ssr: false });

/**
 * One soft white snowflake drawn on a small canvas.
 * The faint shadow around it keeps white snow visible on the light background.
 */
function makeFlake(withShadow: boolean): HTMLCanvasElement {
  const size = 32;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const mid = size / 2;
  if (withShadow) {
    ctx.shadowColor = "rgba(25, 55, 75, 0.7)";
    ctx.shadowBlur = 4;
  }
  const g = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid - 4);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.6, "rgba(255,255,255,0.95)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(mid, mid, mid - 4, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

/** Gentle snow over the whole screen. Off for visitors who ask for reduced motion. */
export default function ChristmasSnow() {
  const theme = useThemeStore((s) => s.theme);
  const [show, setShow] = useState(false);
  const [count, setCount] = useState(140);
  const [flakes, setFlakes] = useState<{ light: HTMLCanvasElement; dark: HTMLCanvasElement } | null>(null);

  useEffect(() => {
    setFlakes({ light: makeFlake(true), dark: makeFlake(false) });
    setCount(window.innerWidth < 768 ? 60 : 140);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setShow(!reduce.matches);
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);

  if (!show || !flakes) return null;

  return (
    <Snowfall
      key={theme}
      snowflakeCount={count}
      images={[theme === "dark" ? flakes.dark : flakes.light]}
      radius={count < 100 ? [2, 5] : [2.5, 7]}
      speed={[0.5, 1.8]}
      wind={[-0.4, 1.2]}
      opacity={[0.75, 1]}
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", zIndex: 999, pointerEvents: "none" }}
    />
  );
}
