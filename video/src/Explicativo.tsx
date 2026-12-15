import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SANS } from "./theme";
import { eio, eout, pop, tw } from "./anim";
import { Background, Icon, Logo, MaskText } from "./ui";
import { CargaScene, ImpactScene, LibrosScene, MosaicScene, ProblemScene } from "./scenes";

type Beat = {
  id: "problem" | "carga" | "impact" | "libros" | "mosaic";
  from: number;
  to: number;
  lines: string[];
  accent?: number[];
};

const LAND = {
  len: 1350,
  logoEnd: 92,
  close: 1200,
  beats: [
    { id: "problem", from: 86, to: 300, lines: ["Tres planillas, un cuaderno", "y un grupo de WhatsApp."] },
    { id: "carga", from: 300, to: 590, lines: ["Con Coopa cargás", "una sola vez."], accent: [1] },
    { id: "impact", from: 590, to: 830, lines: ["Caja, banco y cuentas corrientes", "se actualizan solas."], accent: [1] },
    { id: "libros", from: 830, to: 1040, lines: ["La PIA y los Libros Legales,", "en formato oficial PBA."], accent: [1] },
    { id: "mosaic", from: 1040, to: 1200, lines: ["Socios, cuotas, contabilidad y más,", "en un solo lugar."], accent: [1] },
  ] as Beat[],
};
const VERT = {
  len: 900,
  logoEnd: 62,
  close: 780,
  beats: [
    { id: "problem", from: 56, to: 200, lines: ["Tres planillas,", "un cuaderno y un", "grupo de WhatsApp."] },
    { id: "carga", from: 200, to: 440, lines: ["Con Coopa", "cargás una", "sola vez."], accent: [1, 2] },
    { id: "impact", from: 440, to: 620, lines: ["Caja, banco y", "cuentas corrientes", "se actualizan solas."], accent: [2] },
    { id: "libros", from: 620, to: 780, lines: ["La PIA y los", "Libros Legales,", "en formato oficial PBA."], accent: [2] },
  ] as Beat[],
};
export const EXPL_LEN = LAND.len;
export const VERT_LEN = VERT.len;

export const Explicativo: React.FC<{ vertical?: boolean }> = ({ vertical = false }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const T = vertical ? VERT : LAND;
  const rect = vertical ? { x: 50, y: 700, w: 980, h: 930 } : { x: 190, y: 244, w: 1540, h: 750 };
  const capTop = vertical ? 255 : 44;
  const capSize = vertical ? 98 : 70;
  const chipScale = vertical ? 1.25 : 1.15;

  /* Apertura */
  const lo = tw(f, T.logoEnd - 14, T.logoEnd, 0, 1);
  const logoH = vertical ? 150 : 170;
  const reveal = tw(f, 6, 40, 0, 1, eout);
  const tag = tw(f, 30, 50, 0, 1, eout);

  /* Cierre */
  const cf = f - T.close;
  const wipe = tw(cf, 0, 30, 0, 1, eio);
  const cta = pop(cf, fps, 52);

  const first = T.beats[1].from;
  const lastShot = T.beats[T.beats.length - 1].to;
  const note = tw(f, first + 10, first + 26) * tw(f, lastShot - 14, lastShot, 1, 0);

  return (
    <AbsoluteFill>
      <Background drift={Math.sin(f / 90)} />

      {f < T.logoEnd ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - lo, transform: `translateY(${-lo * 40}px)` }}>
          <div style={{ clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`, transform: `scale(${0.94 + reveal * 0.06})` }}>
            <Logo h={logoH} />
          </div>
          <div
            style={{
              marginTop: logoH * 0.34,
              fontFamily: SANS,
              fontSize: vertical ? 34 : 32,
              fontWeight: 500,
              color: C.gris,
              opacity: tag,
              transform: `translateY(${(1 - tag) * 16}px)`,
              textAlign: "center",
              lineHeight: 1.35,
              maxWidth: vertical ? 760 : 1400,
            }}
          >
            El software para Cooperadoras Escolares{vertical ? <br /> : " "}de la Provincia de Buenos Aires
          </div>
        </AbsoluteFill>
      ) : null}

      {T.beats.map((b) => {
        if (f < b.from - 2 || f > b.to + 2) return null;
        const lf = f - b.from;
        const len = b.to - b.from;
        const op = tw(lf, 4, 20, 0, 1, eout) * tw(lf, len - 12, len, 1, 0);
        const ty = (1 - tw(lf, 4, 26, 0, 1, eout)) * 50 - tw(lf, len - 12, len, 0, 1) * 30;
        const sceneProps = { w: rect.w, h: rect.h, vertical, chipScale };
        return (
          <React.Fragment key={b.id}>
            <div style={{ position: "absolute", left: 0, right: 0, top: capTop, display: "flex", justifyContent: "center" }}>
              <MaskText lines={b.lines} f={lf - 2} out={len - 18} size={capSize} colors={b.lines.map((_, i) => (b.accent?.includes(i) ? C.verde : undefined))} />
            </div>
            <div style={{ position: "absolute", left: rect.x, top: rect.y, opacity: b.id === "problem" ? 1 : op, transform: `translateY(${b.id === "problem" ? 0 : ty}px)` }}>
              {b.id === "problem" ? (
                <div style={{ position: "absolute", left: 0, top: vertical ? 30 : 105 }}>
                  <ProblemScene f={lf} w={rect.w} h={rect.h} vertical={vertical} out={len - 22} />
                </div>
              ) : b.id === "carga" ? (
                <CargaScene f={lf - (vertical ? 20 : 30)} w={rect.w} h={vertical ? 800 : rect.h} hold={200} chipScale={chipScale} modalFrac={vertical ? 0.9 : 0.6} />
              ) : b.id === "impact" ? (
                <ImpactScene f={lf} {...sceneProps} h={vertical ? 860 : rect.h} period={vertical ? 60 : 78} />
              ) : b.id === "libros" ? (
                <LibrosScene f={lf} {...sceneProps} hold={200} />
              ) : (
                <MosaicScene f={lf} w={rect.w} h={rect.h - 30} />
              )}
            </div>
          </React.Fragment>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: vertical ? 215 : 26,
          textAlign: "center",
          fontFamily: SANS,
          fontSize: vertical ? 26 : 21,
          fontWeight: 500,
          color: C.gris,
          opacity: note * 0.9,
          letterSpacing: 0.2,
        }}
      >
        Datos de una cooperadora de ejemplo
      </div>

      {cf >= 0 ? (
        <AbsoluteFill style={{ clipPath: `circle(${wipe * 125}% at 50% 55%)`, background: `linear-gradient(160deg, ${C.verde} 0%, ${C.verdeHover} 100%)`, alignItems: "center", justifyContent: "center" }}>
          <Img
            src={staticFile("coopa-simbolo-blanco.svg")}
            style={{ position: "absolute", width: width * (vertical ? 1.1 : 0.62), right: -width * 0.12, bottom: -height * (vertical ? 0.04 : 0.2), opacity: 0.06, transform: `rotate(${-8 + cf * 0.02}deg)` }}
          />
          <div style={{ opacity: tw(cf, 14, 34, 0, 1, eout), transform: `translateY(${(1 - tw(cf, 14, 40, 0, 1, eout)) * 30}px)` }}>
            <Logo variant="blanco" h={vertical ? 120 : 108} />
          </div>
          <div style={{ height: vertical ? 90 : 56 }} />
          <MaskText
            lines={vertical ? ["Tu cooperadora,", "ordenada", "de una vez."] : ["Tu cooperadora,", "ordenada de una vez."]}
            f={cf - 24}
            size={vertical ? 124 : 112}
            color={C.blanco}
          />
          <div style={{ height: vertical ? 110 : 70 }} />
          <div
            style={{
              display: "flex",
              flexDirection: vertical ? "column" : "row",
              alignItems: "center",
              gap: vertical ? 34 : 30,
              opacity: Math.min(1, cta * 1.5),
              transform: `translateY(${(1 - cta) * 30}px)`,
              fontFamily: SANS,
            }}
          >
            <div
              style={{
                height: vertical ? 104 : 84,
                padding: `0 ${vertical ? 54 : 44}px`,
                borderRadius: 100,
                background: C.blanco,
                color: C.verdeHover,
                fontSize: vertical ? 44 : 36,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 14,
                boxShadow: "0 24px 50px -18px rgba(0,0,0,0.45)",
                whiteSpace: "nowrap",
              }}
            >
              <Icon name="check" size={vertical ? 40 : 34} color={C.verde} sw={2.6} />
              Agendá tu demo gratis
            </div>
            <div style={{ fontSize: vertical ? 46 : 38, fontWeight: 500, color: C.crema, letterSpacing: 0.3 }}>coopa.com.ar</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
