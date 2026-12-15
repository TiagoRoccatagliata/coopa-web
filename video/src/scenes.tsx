import React from "react";
import { useVideoConfig } from "remotion";
import { C, PIA, SANS, SERIF, SHOT } from "./theme";
import { Cam, eio, eout, inOut, pop, toView, trackCam, tw } from "./anim";
import { Chip, Cursor, DocCard, Highlight, Icon, MODAL, MT, Modal, Pill, Stage, Toast, Window, barOf } from "./ui";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ═════════════ Escena: cargar un comprobante (loop de 180 frames) ═════════════ */
export const CARGA_LEN = 180;
export const CargaScene: React.FC<{ f: number; w: number; h: number; hold?: number; chipScale?: number; modalFrac?: number }> = ({
  f: raw,
  w,
  h,
  hold = 0,
  chipScale = 1,
  modalFrac = 0.6,
}) => {
  const { fps } = useVideoConfig();
  // "hold" congela la escena en el frame 152 (resultado a la vista) durante N frames.
  const f = raw <= 152 ? raw : Math.max(152, raw - hold);
  const bar = barOf(w);
  const vw = w;
  const vh = h - bar;
  const T0 = 22;
  const closeF = T0 + MT.close;
  const wide: Cam = { x: 1700, y: 742, z: 1 };
  const zr = 1.42;
  const rowCam: Cam = { x: 1560, y: 384 + vh / (Math.max(vw / SHOT.w, vh / SHOT.h) * zr) / 2, z: zr };
  const cam = trackCam(f, [
    [3, wide],
    [17, { x: 1950, y: 430, z: 1.22 }],
    [T0 + 2, { x: 1950, y: 430, z: 1.22 }],
    [T0 + 26, { x: 1500, y: 742, z: 1 }],
    [closeF, { x: 1500, y: 742, z: 1 }],
    [closeF + 24, rowCam],
    [160, rowCam],
    [178, wide],
  ]);
  const ms = Math.min((vw * modalFrac) / MODAL.w, (vh * 0.9) / MODAL.h);
  const P0 = { x: vw * 0.62, y: vh * 0.64 };
  const B = toView(cam, SHOT.w, SHOT.h, vw, vh, 2269, 182);
  const S = { x: vw / 2 + (MODAL.saveX - MODAL.w / 2) * ms, y: vh / 2 + (MODAL.saveY - MODAL.h / 2) * ms };
  const R = { x: vw * 0.9, y: vh * 0.9 };
  let cx = lerp(P0.x, B.x, tw(f, 3, 17));
  let cy = lerp(P0.y, B.y, tw(f, 3, 17));
  const b = tw(f, T0 + 48, T0 + 82);
  cx = lerp(cx, S.x, b);
  cy = lerp(cy, S.y, b);
  const c = tw(f, closeF + 2, closeF + 24);
  cx = lerp(cx, R.x, c);
  cy = lerp(cy, R.y, c);
  const d = tw(f, 160, 177);
  cx = lerp(cx, P0.x, d);
  cy = lerp(cy, P0.y, d);

  const open = pop(f, fps, T0) * tw(f, closeF, closeF + 8, 1, 0);
  const hl = inOut(f, closeF + 18, 160, 14, 10);
  const chip = pop(f, fps, closeF + 28) * tw(f, 158, 168, 1, 0);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Window w={w} h={h}>
        <Stage src="02-comprobantes.png" sw={SHOT.w} sh={SHOT.h} vw={vw} vh={vh} cam={cam}>
          <Highlight x={473} y={638} w={1970} h={84} p={hl} r={6} />
        </Stage>
        <div style={{ position: "absolute", inset: 0, background: C.carbon, opacity: 0.38 * Math.min(1, open * 1.2) }} />
        <Modal f={f - T0} fps={fps} open={open} scale={ms} />
        <Toast p={inOut(f, closeF + 2, 158, 12)} text="Comprobante guardado" scale={Math.max(0.7, vw / 1500)} />
        <Cursor x={cx} y={cy} f={f} clicks={[19, T0 + MT.press]} size={Math.max(26, vw * 0.026)} />
      </Window>
      <Chip
        icon="tag"
        text="Categoría PIA: S.4.2.a"
        sub="Se imputa sola, una sola vez"
        p={chip}
        scale={chipScale}
        style={{ left: -w * 0.018, bottom: h * 0.07 }}
      />
    </div>
  );
};

/* ═════════════ Escena: el movimiento impacta en caja, banco y cta. cte. ═════════════ */
const IMPACT = [
  {
    src: "05-caja-chica.png",
    hl: [{ x: 474, y: 246, w: 636, h: 279, r: 14 }],
    chip: { icon: "wallet" as const, text: "Caja Chica actualizada" },
  },
  {
    src: "06-banco.png",
    hl: [
      { x: 473, y: 693, w: 1970, h: 84, r: 6 },
      { x: 474, y: 246, w: 636, h: 240, r: 14 },
    ],
    chip: { icon: "book" as const, text: "Libro Banco generado" },
  },
  {
    src: "07-cuentas-corrientes.png",
    hl: [{ x: 473, y: 576, w: 1970, h: 82, r: 6 }],
    chip: { icon: "swap" as const, text: "Cuenta corriente actualizada" },
  },
];

export const ImpactScene: React.FC<{ f: number; w: number; h: number; period?: number; vertical?: boolean; chipScale?: number }> = ({
  f,
  w,
  h,
  period = 60,
  vertical = false,
  chipScale = 1,
}) => {
  const fw = w * (vertical ? 0.88 : 0.8);
  const fh = h * (vertical ? 0.62 : 0.74);
  const baseX = 0;
  const baseY = h - fh - h * 0.07;
  const dx = (w - fw) / 2;
  const dy = -(baseY - h * 0.03) / 2;
  const bar = barOf(fw);
  const vw = fw;
  const vh = fh - bar;
  const tau = 22 / period;
  // cámara: contenido de la app sin la barra lateral
  const base = Math.max(vw / SHOT.w, vh / SHOT.h);
  const z0 = Math.max(1, vw / 2010 / base);
  const tokenScale = chipScale;

  const cards = IMPACT.map((cfg, i) => {
    const u = (((f / period - i) % 3) + 3) % 3;
    const k = Math.floor(u);
    const t = u - k;
    const e = t > 1 - tau ? eio((t - (1 - tau)) / tau) : 0;
    const from = [0, 2, 1][k];
    const to = [2, 1, 0][k];
    const depth = from + (to - from) * e;
    const swing = k === 0 ? Math.sin(Math.PI * e) : 0;
    const z = k === 0 ? (e < 0.5 ? 3 : 0) : k === 2 ? 2 : 1;
    const lf = t * period;
    const frontLen = period * (1 - tau);
    const hp = k === 0 ? inOut(lf, 6, frontLen - 12, 14, 9) : 0;
    const cp = k === 0 ? inOut(lf, 12, frontLen - 10, 14, 8) : 0;
    const zoom = k === 0 ? 1 + 0.05 * t : k === 1 ? 1.05 - 0.05 * t : 1;
    const zz = z0 * zoom;
    const cam: Cam = { x: 436 + vw / (base * zz) / 2, y: 118 + vh / (base * zz) / 2, z: zz };
    const sc = 1 - 0.07 * depth;
    return {
      z,
      cp,
      cfg,
      node: (
        <div
          key={i}
          style={{
            position: "absolute",
            left: baseX,
            top: baseY,
            zIndex: z,
            transformOrigin: "50% 50%",
            transform: `translate(${dx * depth - swing * fw * 0.3}px, ${dy * depth + swing * fh * 0.04}px) scale(${sc}) rotate(${-swing * 3}deg)`,
          }}
        >
          <Window w={fw} h={fh} dim={0.11 * depth}>
            <Stage src={cfg.src} sw={SHOT.w} sh={SHOT.h} vw={vw} vh={vh} cam={cam}>
              {cfg.hl.map((r, j) => (
                <Highlight key={j} {...r} p={hp} />
              ))}
            </Stage>
          </Window>
        </div>
      ),
    };
  });
  // pulso del comprobante cada vez que cambia la tarjeta
  const ph = (f % period) / period;
  const pulse = Math.max(0, 1 - Math.abs(ph * period - 10) / 10);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {cards.map((c) => c.node)}
      {/* Comprobante origen */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          zIndex: 5,
          display: "flex",
          alignItems: "center",
          gap: 14 * tokenScale,
          padding: `${13 * tokenScale}px ${22 * tokenScale}px ${13 * tokenScale}px ${14 * tokenScale}px`,
          borderRadius: 18 * tokenScale,
          background: C.blanco,
          border: `1.500px solid ${C.verde}`,
          boxShadow: `0 0 0 ${pulse * 9 * tokenScale}px rgba(91,112,82,${0.18 * pulse}), 0 20px 40px -16px rgba(45,45,42,0.35)`,
          fontFamily: SANS,
          transform: `scale(${1 + pulse * 0.03})`,
          transformOrigin: "0 50%",
        }}
      >
        <div style={{ width: 46 * tokenScale, height: 46 * tokenScale, borderRadius: 12 * tokenScale, background: C.crema, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="doc" size={27 * tokenScale} color={C.verde} />
        </div>
        <div>
          <div style={{ fontSize: 16 * tokenScale, fontWeight: 600, letterSpacing: 1 * tokenScale, textTransform: "uppercase", color: C.gris }}>Un comprobante</div>
          <div style={{ fontSize: 23 * tokenScale, fontWeight: 600, color: C.carbon, whiteSpace: "nowrap", marginTop: 2 }}>
            Forrajera del Centro · $ 91.200,00
          </div>
        </div>
      </div>
      {cards.map((c, i) => (
        <Chip key={i} icon={c.cfg.chip.icon} text={c.cfg.chip.text} p={c.cp} scale={chipScale} style={{ left: fw * 0.05, top: baseY + fh - 34 * chipScale, zIndex: 6 }} />
      ))}
    </div>
  );
};

/* ═════════════ Escena: PIA y Libros generados (loop de 180 frames) ═════════════ */
const DOCS = [
  { title: "Cuadro PIA", sub: "Formato oficial PBA", kind: "pia" as const },
  { title: "Libro Banco", sub: "Libro Legal", kind: "libro" as const },
  { title: "Libro Caja", sub: "Libro Legal", kind: "libro" as const },
  { title: "Libro Diario", sub: "Libro Legal", kind: "libro" as const },
];
export const LibrosScene: React.FC<{ f: number; w: number; h: number; hold?: number; vertical?: boolean; chipScale?: number }> = ({
  f: raw,
  w,
  h,
  hold = 0,
  vertical = false,
  chipScale = 1,
}) => {
  const { fps } = useVideoConfig();
  const f = raw <= 150 ? raw : Math.max(150, raw - hold);
  const pw = vertical ? w : w * 0.6;
  const ph = vertical ? h * 0.47 : h * 0.9;
  const py = vertical ? 0 : h * 0.05;
  const bar = barOf(pw);
  const cam = trackCam(f, [
    [0, { x: 640, y: 330, z: 1.2 }],
    [60, { x: 700, y: 520, z: 1.2 }],
    [84, { x: 1650, y: 900, z: 1.2 }],
    [156, { x: 1650, y: 1000, z: 1.2 }],
    [178, { x: 640, y: 330, z: 1.2 }],
  ]);
  const gap = vertical ? 16 : 14;
  const colX = vertical ? 0 : w * 0.635;
  const colW = vertical ? w : w - colX;
  const sc = vertical ? (w - gap) / 2 / 380 : Math.min(colW / 380, h / 640);
  const cardH = 120 * sc;
  const docsH = vertical ? cardH * 2 + gap : cardH * 4 + gap * 3;
  const btnH = 60 * sc;
  const colTop = vertical ? ph + 34 : (h - (docsH + gap * 1.6 + btnH)) / 2;
  const out = tw(f, 160, 172, 1, 0);
  const btnP = 1;
  const btnY = colTop + docsH + gap * 1.6;
  const pdfW = 232 * sc;
  const P0 = { x: w * 0.47, y: h * 0.86 };
  const T = { x: colX + pdfW * 0.55, y: btnY + btnH * 0.55 };
  const a = tw(f, 78, 98);
  const d = tw(f, 160, 177);
  const cx = lerp(lerp(P0.x, T.x, a), P0.x, d);
  const cy = lerp(lerp(P0.y, T.y, a), P0.y, d);
  const press = f >= 99 && f <= 106 ? 1 : 0;
  const chip = pop(f, fps, 108) * out;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: 0, top: py }}>
        <Window w={pw} h={ph}>
          <Stage src="04-pia.png" sw={PIA.w} sh={PIA.h} vw={pw} vh={ph - bar} cam={cam}>
            <Highlight x={6} y={533} w={1124} h={54} p={inOut(f, 16, 62, 14, 10)} r={4} bw={4} />
            <Highlight x={1146} y={971} w={1124} h={54} p={inOut(f, 92, 158, 14, 10)} r={4} bw={4} />
          </Stage>
        </Window>
      </div>
      {DOCS.map((dcc, i) => {
        const col = vertical ? i % 2 : 0;
        const row = vertical ? Math.floor(i / 2) : i;
        return (
          <DocCard
            key={i}
            {...dcc}
            p={1}
            done={pop(f, fps, 26 + i * 13) * out}
            scale={sc * (vertical ? 1 : 0.96)}
            style={{ position: "absolute", left: colX + col * (380 * sc + gap), top: colTop + row * (cardH + gap), boxSizing: "border-box" }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: colX,
          top: btnY,
          display: "flex",
          gap: 12 * sc,
          opacity: Math.min(1, btnP * 1.5),
          transform: `translateY(${(1 - btnP) * 20}px)`,
        }}
      >
        <Pill text="Descargar PDF" icon="download" scale={sc} press={press} style={{ width: pdfW, padding: 0 }} />
        <Pill text="Excel" icon="table" solid={false} scale={sc} />
      </div>
      <Chip icon="check" text="PIA cuadrada" sub="Entradas y salidas, al día" p={chip} scale={chipScale} style={{ left: vertical ? pw * 0.04 : -w * 0.015, top: py + ph - (vertical ? 120 : 46) * chipScale }} />
      <Cursor x={cx} y={cy} f={f} clicks={[100]} size={Math.max(26, w * 0.026)} opacity={1} />
    </div>
  );
};

/* ═════════════ Ilustración del problema: planillas, cuaderno, grupo ═════════════ */
const Sheet: React.FC<{ s: number; tint: string }> = ({ s, tint }) => (
  <div style={{ width: 250 * s, height: 190 * s, borderRadius: 14 * s, background: "#fff", border: `1px solid ${C.borde}`, overflow: "hidden" }}>
    <div style={{ height: 30 * s, background: tint, opacity: 0.85 }} />
    {[0, 1, 2, 3, 4].map((r) => (
      <div key={r} style={{ display: "flex", borderBottom: `1px solid ${C.arena}`, height: 31 * s }}>
        {[0, 1, 2, 3].map((c) => (
          <div key={c} style={{ flex: c === 0 ? 1.6 : 1, borderRight: `1px solid ${C.arena}`, display: "flex", alignItems: "center", padding: `0 ${8 * s}px` }}>
            <div style={{ height: 6 * s, borderRadius: 6, width: `${[70, 45, 60, 35, 80][(r * 3 + c * 2) % 5]}%`, background: (r + c) % 4 === 3 ? C.terracota : C.arena, opacity: (r + c) % 4 === 3 ? 0.7 : 1 }} />
          </div>
        ))}
      </div>
    ))}
  </div>
);
const Notebook: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: 200 * s, height: 250 * s, borderRadius: 12 * s, background: "#FFFDF7", border: `1px solid ${C.borde}`, position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 34 * s, top: 0, bottom: 0, width: 2 * s, background: C.terracota, opacity: 0.45 }} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (40 + i * 30) * s, height: 1, background: C.arena }} />
    ))}
    <svg width={200 * s} height={250 * s} viewBox="0 0 200 250" style={{ position: "absolute", inset: 0 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M46 ${33 + i * 30} q 8 -9 16 0 t 16 0 t 16 0 t 16 0 ${i % 2 ? "t 16 0 t 16 0" : "t 16 0"}`}
          fill="none"
          stroke={i === 3 ? C.terracota : "#4A5563"}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.75"
        />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <circle key={i} cx="14" cy={24 + i * 29} r="5" fill={C.crema} stroke={C.borde} />
      ))}
    </svg>
  </div>
);
const ChatCard: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: 250 * s, height: 250 * s, borderRadius: 18 * s, background: "#fff", border: `1px solid ${C.borde}`, overflow: "hidden", fontFamily: SANS }}>
    <div style={{ height: 44 * s, background: C.verde, display: "flex", alignItems: "center", gap: 10 * s, padding: `0 ${14 * s}px`, color: "#fff", fontSize: 17 * s, fontWeight: 600 }}>
      <div style={{ width: 24 * s, height: 24 * s, borderRadius: "50%", background: "rgba(255,255,255,0.3)" }} /> Cooperadora
    </div>
    <div style={{ padding: 12 * s, display: "flex", flexDirection: "column", gap: 9 * s, background: "#F4EFE8", height: "100%" }}>
      {[
        { t: "¿Quién tiene la factura?", me: false },
        { t: "Estaba en el cuaderno…", me: true },
        { t: "¿Y la planilla nueva?", me: false },
        { t: "¿Cuánto hay en el banco?", me: false },
      ].map((m, i) => (
        <div
          key={i}
          style={{
            alignSelf: m.me ? "flex-end" : "flex-start",
            background: m.me ? "#DCE8D4" : "#fff",
            borderRadius: 12 * s,
            padding: `${7 * s}px ${11 * s}px`,
            fontSize: 15.5 * s,
            color: C.carbon,
            whiteSpace: "nowrap",
            boxShadow: "0 1px 2px rgba(45,45,42,0.1)",
          }}
        >
          {m.t}
        </div>
      ))}
    </div>
  </div>
);

export const ProblemScene: React.FC<{ f: number; w: number; h: number; vertical?: boolean; out: number }> = ({ f, w, h, vertical = false, out }) => {
  const { fps } = useVideoConfig();
  const s = vertical ? w / 760 : w / 1250;
  const items = [
    { n: <Sheet s={s} tint={C.verde} />, label: "Planilla de caja", w: 250, h: 190, rot: -5 },
    { n: <Sheet s={s} tint={C.terracota} />, label: "Planilla de banco", w: 250, h: 190, rot: 3 },
    { n: <Sheet s={s} tint="#8A8F6A" />, label: "Planilla de la PIA", w: 250, h: 190, rot: -2 },
    { n: <Notebook s={s} />, label: "El cuaderno", w: 200, h: 250, rot: 4 },
    { n: <ChatCard s={s} />, label: "El grupo de WhatsApp", w: 250, h: 250, rot: -3 },
  ];
  // posiciones (centro) en unidades de diseño
  const pos = vertical
    ? [
        [140, 130],
        [400, 170],
        [640, 120],
        [215, 470],
        [540, 480],
      ]
    : [
        [135, 150],
        [385, 235],
        [635, 140],
        [870, 240],
        [1110, 180],
      ];
  const o = tw(f, out, out + 18, 0, 1);
  const cxm = vertical ? 380 : 625;
  const cym = vertical ? 300 : 200;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {items.map((it, i) => {
        const p = pop(f, fps, 8 + i * 8);
        const bob = Math.sin((f + i * 17) / 22) * 6 * s;
        const x = lerp(pos[i][0], cxm, o) * s;
        const y = lerp(pos[i][1], cym, o) * s;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - (it.w * s) / 2,
              top: y - (it.h * s) / 2 + bob,
              opacity: Math.min(1, p * 1.5) * (1 - o),
              transform: `translateY(${(1 - p) * 60}px) rotate(${it.rot * (1 - o) + (1 - p) * it.rot}deg) scale(${(0.85 + 0.15 * p) * (1 - o * 0.5)})`,
              filter: "drop-shadow(0 24px 30px rgba(45,45,42,0.20))",
            }}
          >
            {it.n}
            <div
              style={{
                marginTop: 14 * s,
                textAlign: "center",
                fontFamily: SANS,
                fontSize: 21 * s,
                fontWeight: 600,
                color: C.gris,
                whiteSpace: "nowrap",
                width: it.w * s,
                display: "flex",
                justifyContent: "center",
              }}
            >
              {it.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ═════════════ Mosaico de módulos ═════════════ */
const MOSAIC = [
  { src: "08-socios-y-cuotas.png", label: "Socios y Cuotas" },
  { src: "11-asientos.png", label: "Contabilidad" },
  { src: "02-comprobantes.png", label: "Comprobantes" },
  { src: "06-banco.png", label: "Tesorería" },
  { src: "01-panel-de-control.png", label: "Panel de Control" },
  { src: "12-guias-de-uso.png", label: "Guías de uso" },
];
export const MosaicScene: React.FC<{ f: number; w: number; h: number; vertical?: boolean }> = ({ f, w, h, vertical = false }) => {
  const { fps } = useVideoConfig();
  const cols = vertical ? 2 : 3;
  const rows = MOSAIC.length / cols;
  const gap = w * 0.022;
  const cw = (w - gap * (cols - 1)) / cols;
  const ch = (h - gap * (rows - 1)) / rows;
  const bar = barOf(cw);
  const drift = tw(f, 0, 150, 0, 1, (t) => t);
  return (
    <div style={{ position: "relative", width: w, height: h, transform: `scale(${1 + drift * 0.025})` }}>
      {MOSAIC.map((m, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const p = pop(f, fps, 6 + (col + row) * 6 + (i % 2) * 3);
        const lp = pop(f, fps, 22 + i * 5);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: col * (cw + gap),
              top: row * (ch + gap),
              opacity: Math.min(1, p * 1.4),
              transform: `translateY(${(1 - p) * 70}px) scale(${0.9 + 0.1 * p})`,
            }}
          >
            <Window w={cw} h={ch}>
              <Stage src={m.src} sw={SHOT.w} sh={SHOT.h} vw={cw} vh={ch - bar} cam={{ x: 1300 + drift * 120, y: 500, z: 1.12 }} />
            </Window>
            <div
              style={{
                position: "absolute",
                left: cw * 0.05,
                bottom: -ch * 0.045,
                padding: `${cw * 0.018}px ${cw * 0.045}px`,
                borderRadius: 100,
                background: C.verde,
                color: "#fff",
                fontFamily: SERIF,
                fontWeight: 600,
                fontSize: cw * 0.058,
                whiteSpace: "nowrap",
                boxShadow: "0 14px 26px -10px rgba(45,45,42,0.45)",
                opacity: Math.min(1, lp * 1.5),
                transform: `translateY(${(1 - lp) * 16}px)`,
              }}
            >
              {m.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
export { eout };
