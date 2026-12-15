import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, PIA, SANS, SHOT } from "./theme";
import { Cam, eout, inOut, money, pop, toView, trackCam, tw } from "./anim";
import { Background, Chip, Cursor, Highlight, MODAL, MT, Modal, Stage, Toast, Window, barOf } from "./ui";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const HERO_LEN = 420;

export const HeroLoop: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const W = 1440;
  const H = 880;
  const bar = barOf(W);
  const vw = W;
  const vh = H - bar;
  const full: Cam = { x: 1243, y: 742, z: 1 };

  const CLICK1 = 58;
  const T0 = 62;
  const SAVE = T0 + MT.press; // 150
  const closeF = T0 + MT.close; // 154
  const CLICK3 = 296;

  const cam = trackCam(f, [
    [24, full],
    [54, { x: 1800, y: 960, z: 1.28 }],
    [T0 + 2, { x: 1800, y: 960, z: 1.28 }],
    [T0 + 28, full],
    [closeF + 2, full],
    [closeF + 32, { x: 1172, y: 380, z: 1.72 }],
    [262, { x: 1172, y: 380, z: 1.72 }],
    [286, full],
  ]);
  const piaCam = trackCam(f, [
    [300, { x: 1500, y: 300, z: 1.2 }],
    [346, { x: 1708, y: 1250, z: 1.5 }],
    [400, { x: 1708, y: 1250, z: 1.5 }],
  ]);
  const piaOp = tw(f, 299, 312) * tw(f, 390, 406, 1, 0);

  // Cursor
  const ms = Math.min((vw * 0.6) / MODAL.w, (vh * 0.9) / MODAL.h);
  const P0 = { x: vw * 0.44, y: vh * 0.6 };
  const B1 = toView(cam, SHOT.w, SHOT.h, vw, vh, 2041, 1044);
  const S = { x: vw / 2 + (MODAL.saveX - MODAL.w / 2) * ms, y: vh / 2 + (MODAL.saveY - MODAL.h / 2) * ms };
  const R1 = { x: vw * 0.62, y: vh * 0.8 };
  const B3 = toView(cam, SHOT.w, SHOT.h, vw, vh, 2041, 1140);
  const R2 = { x: vw * 0.3, y: vh * 0.78 };
  let cx = P0.x;
  let cy = P0.y;
  const seg = (t: number, to: { x: number; y: number }) => {
    cx = lerp(cx, to.x, t);
    cy = lerp(cy, to.y, t);
  };
  seg(tw(f, 24, 54), B1);
  seg(tw(f, T0 + 48, T0 + 82), S);
  seg(tw(f, closeF + 2, closeF + 30), R1);
  seg(tw(f, 266, 292), B3);
  seg(tw(f, 302, 334), R2);
  seg(tw(f, 392, 416), P0);

  const open = pop(f, fps, T0) * tw(f, closeF, closeF + 8, 1, 0);

  // KPI Banco
  const before = 10010100;
  const after = 9918900;
  const cnt = f > 340 ? before : lerp(before, after, tw(f, 196, 244, 0, 1, eout));
  const kpiHl = inOut(f, 188, 262, 16, 12);
  const delta = pop(f, fps, 200) * tw(f, 258, 268, 1, 0);
  const rowHl = 0;

  return (
    <AbsoluteFill>
      <Background drift={Math.sin((f / HERO_LEN) * Math.PI * 2)} />
      <div style={{ position: "absolute", left: (width - W) / 2, top: (height - H) / 2 - 6 }}>
        <Window w={W} h={H}>
          <Stage src="01-panel-de-control.png" sw={SHOT.w} sh={SHOT.h} vw={vw} vh={vh} cam={cam}>
            {/* valor del KPI Banco redibujado para poder animarlo */}
            <div
              style={{
                position: "absolute",
                left: 1063,
                top: 334,
                width: 372,
                height: 70,
                background: C.blanco,
                fontFamily: SANS,
                fontSize: 46.5,
                fontWeight: 400,
                color: C.carbon,
                display: "flex",
                alignItems: "center",
                paddingLeft: 5,
                letterSpacing: -0.2,
                whiteSpace: "nowrap",
              }}
            >
              {money(cnt)}
            </div>
            <Highlight x={974} y={246} w={470} h={274} p={kpiHl} r={14} />
            {delta > 0.001 ? (
              <div
                style={{
                  position: "absolute",
                  left: 1017,
                  top: 426,
                  padding: "7px 16px",
                  borderRadius: 100,
                  background: "#FBEDEA",
                  color: "#B4442F",
                  fontFamily: SANS,
                  fontSize: 26,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  opacity: Math.min(1, delta * 1.5),
                  transform: `translateY(${(1 - delta) * 14}px)`,
                }}
              >
                − $ 91.200,00 · Transferencia
              </div>
            ) : null}
            <Highlight x={516} y={1224} w={1052} h={108} p={rowHl} r={6} />
          </Stage>
          {piaOp > 0.001 ? (
            <div style={{ position: "absolute", inset: 0, opacity: piaOp, transform: `translateY(${(1 - piaOp) * 24}px)` }}>
              <Stage src="04-pia.png" sw={PIA.w} sh={PIA.h} vw={vw} vh={vh} cam={piaCam}>
                <Highlight x={1146} y={1309} w={1124} h={62} p={inOut(f, 344, 392, 14, 10)} r={4} bw={4} />
                {(() => {
                  const p = pop(f, fps, 352) * tw(f, 388, 396, 1, 0);
                  return p > 0.001 ? (
                    <div
                      style={{
                        position: "absolute",
                        left: 1500,
                        top: 1150,
                        width: 740,
                        height: 104,
                        borderRadius: 18,
                        background: C.blanco,
                        border: `2px solid ${C.verde}`,
                        boxShadow: "0 30px 60px -18px rgba(45,45,42,0.45)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0 28px",
                        boxSizing: "border-box",
                        fontFamily: SANS,
                        opacity: Math.min(1, p * 1.5),
                        transform: `translateY(${(1 - p) * 26}px) scale(${0.94 + 0.06 * p})`,
                        transformOrigin: "80% 100%",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <span style={{ padding: "6px 14px", borderRadius: 10, background: C.verde, color: "#fff", fontWeight: 600, fontSize: 28 }}>S.4.2.a</span>
                        <span style={{ fontSize: 27, color: C.gris, fontWeight: 500 }}>imputado</span>
                      </div>
                      <span style={{ fontSize: 34, fontWeight: 600, color: C.carbon }}>+ $ 91.200,00</span>
                    </div>
                  ) : null;
                })()}
              </Stage>
            </div>
          ) : null}
          <div style={{ position: "absolute", inset: 0, background: C.carbon, opacity: 0.38 * Math.min(1, open * 1.2) }} />
          <Modal f={f - T0} fps={fps} open={open} scale={ms} />
          <Toast p={inOut(f, closeF + 2, 250, 12)} text="Comprobante guardado" />
          <Cursor x={cx} y={cy} f={f} clicks={[CLICK1, SAVE, CLICK3]} size={38} />
        </Window>
        <Chip icon="bank" text="Banco actualizado" p={pop(f, fps, 208) * tw(f, 262, 272, 1, 0)} style={{ left: -44, top: H * 0.62 }} />
        <Chip icon="book" text="Libro Banco generado" p={pop(f, fps, 224) * tw(f, 266, 276, 1, 0)} style={{ right: -44, top: H * 0.74 }} />
        <Chip icon="check" text="PIA cuadrada" sub="Entradas y salidas, al día" p={pop(f, fps, 358) * tw(f, 390, 400, 1, 0)} style={{ left: -44, top: H * 0.36 }} />
      </div>
    </AbsoluteFill>
  );
};
