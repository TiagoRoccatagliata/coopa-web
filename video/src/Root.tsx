import React from "react";
import { Composition } from "remotion";
import "./theme";
import { HERO_LEN, HeroLoop } from "./HeroLoop";
import { Paso1, Paso2, Paso3 } from "./Pasos";
import { EXPL_LEN, Explicativo, VERT_LEN } from "./Explicativo";

export const Root: React.FC = () => (
  <>
    <Composition id="HeroLoop" component={HeroLoop} width={1600} height={1000} fps={30} durationInFrames={HERO_LEN} />
    <Composition id="Paso1" component={Paso1} width={1280} height={800} fps={30} durationInFrames={180} />
    <Composition id="Paso2" component={Paso2} width={1280} height={800} fps={30} durationInFrames={180} />
    <Composition id="Paso3" component={Paso3} width={1280} height={800} fps={30} durationInFrames={180} />
    <Composition id="Explicativo" component={Explicativo} width={1920} height={1080} fps={30} durationInFrames={EXPL_LEN} defaultProps={{ vertical: false }} />
    <Composition id="Vertical" component={Explicativo} width={1080} height={1920} fps={30} durationInFrames={VERT_LEN} defaultProps={{ vertical: true }} />
  </>
);
