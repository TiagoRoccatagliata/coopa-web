import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "./ui";
import { CargaScene, ImpactScene, LibrosScene } from "./scenes";

const Frame: React.FC<{ children: (w: number, h: number) => React.ReactNode; padX?: number; padY?: number }> = ({ children, padX = 64, padY = 48 }) => {
  const { width, height } = useVideoConfig();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background drift={Math.sin((f / 180) * Math.PI * 2)} />
      <div style={{ position: "absolute", left: padX, top: padY }}>{children(width - padX * 2, height - padY * 2)}</div>
    </AbsoluteFill>
  );
};

export const Paso1: React.FC = () => {
  const f = useCurrentFrame();
  return <Frame>{(w, h) => <CargaScene f={f} w={w} h={h} chipScale={0.95} />}</Frame>;
};
export const Paso2: React.FC = () => {
  const f = useCurrentFrame();
  return <Frame padY={40}>{(w, h) => <ImpactScene f={f} w={w} h={h} period={60} chipScale={0.95} />}</Frame>;
};
export const Paso3: React.FC = () => {
  const f = useCurrentFrame();
  return <Frame>{(w, h) => <LibrosScene f={f} w={w} h={h} chipScale={0.95} />}</Frame>;
};
