import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, SANS, SERIF } from "./theme";
import { Cam, camXf, clamp, eout, tw } from "./anim";

/* ───────────── Fondo ───────────── */
export const Background: React.FC<{ drift?: number }> = ({ drift = 0 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.blanco} 0%, ${C.crema} 62%, #EBDCCD 100%)` }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(60% 55% at ${18 + drift * 4}% ${12 + drift * 3}%, rgba(91,112,82,0.13), transparent 70%), radial-gradient(50% 50% at ${88 - drift * 4}% ${92 - drift * 3}%, rgba(182,115,82,0.14), transparent 70%)`,
      }}
    />
  </AbsoluteFill>
);

/* ───────────── Iconos propios ───────────── */
type IconName = "check" | "book" | "wallet" | "bank" | "doc" | "download" | "swap" | "leaf" | "table" | "lock" | "tag" | "chat";
export const Icon: React.FC<{ name: IconName; size?: number; color?: string; sw?: number }> = ({
  name,
  size = 24,
  color = "currentColor",
  sw = 2,
}) => {
  const p = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<IconName, React.ReactNode> = {
    check: <path d="M5 12.5l4.5 4.5L19 7.5" {...p} />,
    book: (
      <>
        <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z" {...p} />
        <path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z" {...p} />
      </>
    ),
    wallet: (
      <>
        <rect x="3.5" y="5.5" width="17" height="13.5" rx="2.5" {...p} />
        <path d="M20.5 10h-5a2.25 2.25 0 0 0 0 4.5h5" {...p} />
      </>
    ),
    bank: (
      <>
        <path d="M3.5 9.5L12 4l8.5 5.5z" {...p} />
        <path d="M6 10v7M10 10v7M14 10v7M18 10v7M3.5 20h17" {...p} />
      </>
    ),
    doc: (
      <>
        <path d="M6.5 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5z" {...p} />
        <path d="M13.5 3.5V8H18M8.5 12.5h7M8.5 16h5" {...p} />
      </>
    ),
    download: <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M4.5 19.5h15" {...p} />,
    swap: <path d="M4 9h15m0 0l-3.5-3.5M20 15H5m0 0l3.5 3.5" {...p} />,
    leaf: <path d="M5 19c0-8 5-13 14-13 0 9-5 14-13 13zm0 0l8-8" {...p} />,
    table: (
      <>
        <rect x="3.5" y="4.5" width="17" height="15" rx="2" {...p} />
        <path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15" {...p} />
      </>
    ),
    lock: (
      <>
        <rect x="5.5" y="10.5" width="13" height="9" rx="2" {...p} />
        <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" {...p} />
      </>
    ),
    tag: (
      <>
        <path d="M3.5 12.2V5a1.5 1.5 0 0 1 1.5-1.5h7.2a1.5 1.5 0 0 1 1 .4l7 7a1.5 1.5 0 0 1 0 2.2l-7.2 7.100a1.5 1.5 0 0 1-2.100 0l-7-7a1.500 1.500 0 0 1-.4-1z" {...p} />
        <circle cx="8.300" cy="8.300" r="1.300" {...p} />
      </>
    ),
    chat: <path d="M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H10l-4.500 4v-4A2.500 2.500 0 0 1 4 13.500z" {...p} />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
      {paths[name]}
    </svg>
  );
};

/* ───────────── Ventana de navegador ───────────── */
export const Window: React.FC<{
  w: number;
  h: number;
  bar?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  dim?: number;
  url?: string;
}> = ({ w, h, bar = Math.round(clamp(w * 0.03, 26, 48)), children, style, dim = 0, url = "coopa.com.ar" }) => {
  const r = Math.round(bar * 0.42);
  const dot = Math.round(bar * 0.28);
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: r,
        background: C.blanco,
        boxShadow: `0 ${bar * 1.2}px ${bar * 2.6}px -${bar * 0.6}px rgba(45,45,42,0.30), 0 ${bar * 0.25}px ${bar * 0.6}px rgba(45,45,42,0.08), 0 0 0 1px rgba(45,45,42,0.10)`,
        overflow: "hidden",
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          height: bar,
          background: "#F5EEE7",
          borderBottom: `1px solid ${C.arena}`,
          display: "flex",
          alignItems: "center",
          padding: `0 ${bar * 0.45}px`,
          gap: dot * 0.6,
          position: "relative",
        }}
      >
        {[C.terracota, C.arena, C.verde].map((c, i) => (
          <div key={i} style={{ width: dot, height: dot, borderRadius: dot, background: c, opacity: i === 1 ? 1 : 0.75 }} />
        ))}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%,-50%)",
            height: bar * 0.6,
            padding: `0 ${bar * 0.55}px`,
            borderRadius: bar,
            background: C.blanco,
            border: `1px solid ${C.arena}`,
            display: "flex",
            alignItems: "center",
            gap: bar * 0.16,
            fontFamily: SANS,
            fontSize: bar * 0.33,
            fontWeight: 500,
            color: C.gris,
            whiteSpace: "nowrap",
          }}
        >
          <Icon name="lock" size={bar * 0.34} color={C.verde} sw={2.2} />
          {url}
        </div>
      </div>
      <div style={{ position: "relative", width: w, height: h - bar, overflow: "hidden" }}>{children}</div>
      {dim > 0 ? (
        <div style={{ position: "absolute", inset: 0, background: C.carbon, opacity: dim, pointerEvents: "none" }} />
      ) : null}
    </div>
  );
};
export const barOf = (w: number) => Math.round(clamp(w * 0.03, 26, 48));

/* ───────────── Captura con cámara ───────────── */
export const Stage: React.FC<{
  src: string;
  sw: number;
  sh: number;
  vw: number;
  vh: number;
  cam: Cam;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ src, sw, sh, vw, vh, cam, children, style }) => {
  const { s, tx, ty } = camXf(cam, sw, sh, vw, vh);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: vw, height: vh, overflow: "hidden", ...style }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: sw,
          height: sh,
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${s})`,
        }}
      >
        <Img src={staticFile(src)} style={{ width: sw, height: sh, display: "block" }} />
        {children}
      </div>
    </div>
  );
};

/* ───────────── Resaltado (en coordenadas de captura) ───────────── */
export const Highlight: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  p: number;
  r?: number;
  color?: string;
  bw?: number;
}> = ({ x, y, w, h, p, r = 14, color = C.verde, bw = 5 }) => {
  if (p <= 0.001) return null;
  const pad = 8 + (1 - p) * 26;
  return (
    <div
      style={{
        position: "absolute",
        left: x - pad,
        top: y - pad,
        width: w + pad * 2,
        height: h + pad * 2,
        borderRadius: r + pad,
        border: `${bw}px solid ${color}`,
        background: color === C.verde ? "rgba(91,112,82,0.10)" : "rgba(182,115,82,0.10)",
        boxShadow: `0 0 0 ${10 * p}px ${color === C.verde ? "rgba(91,112,82,0.14)" : "rgba(182,115,82,0.14)"}, 0 18px 40px -12px rgba(45,45,42,0.25)`,
        opacity: p,
      }}
    />
  );
};

/* ───────────── Cursor con click ───────────── */
export const Cursor: React.FC<{ x: number; y: number; f: number; clicks?: number[]; size?: number; opacity?: number }> = ({
  x,
  y,
  f,
  clicks = [],
  size = 34,
  opacity = 1,
}) => {
  let press = 0;
  const rings: React.ReactNode[] = [];
  clicks.forEach((c, i) => {
    const d = f - c;
    if (d >= -4 && d <= 8) press = Math.max(press, d < 0 ? (d + 4) / 4 : 1 - d / 8);
    if (d >= 0 && d <= 20) {
      const t = eout(d / 20);
      rings.push(
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - size * 1.5,
            top: y - size * 1.5,
            width: size * 3,
            height: size * 3,
            borderRadius: "50%",
            border: `${size * 0.09}px solid ${C.verde}`,
            background: "rgba(91,112,82,0.16)",
            transform: `scale(${0.2 + t * 0.8})`,
            opacity: (1 - t) * opacity,
          }}
        />
      );
    }
  });
  return (
    <>
      {rings}
      <svg
        width={size}
        height={size * 1.2}
        viewBox="0 0 20 24"
        style={{
          position: "absolute",
          left: x - size * 0.14,
          top: y - size * 0.08,
          transform: `scale(${1 - press * 0.16})`,
          transformOrigin: "20% 10%",
          filter: "drop-shadow(0 3px 5px rgba(45,45,42,0.35))",
          opacity,
        }}
      >
        <path d="M3 1.500v17.200l4.300-3.900 2.900 6.600 3-1.300-2.900-6.500h6.100z" fill={C.carbon} stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" />
      </svg>
    </>
  );
};

/* ───────────── Chip flotante ───────────── */
export const Chip: React.FC<{
  icon: Parameters<typeof Icon>[0]["name"];
  text: string;
  sub?: string;
  p: number;
  scale?: number;
  style?: React.CSSProperties;
  tone?: "verde" | "terracota";
}> = ({ icon, text, sub, p, scale = 1, style, tone = "verde" }) => {
  if (p <= 0.001) return null;
  const col = tone === "verde" ? C.verde : C.terracota;
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        gap: 14 * scale,
        padding: `${12 * scale}px ${26 * scale}px ${12 * scale}px ${12 * scale}px`,
        borderRadius: 100,
        background: C.blanco,
        border: `1px solid ${C.arena}`,
        boxShadow: "0 22px 44px -14px rgba(45,45,42,0.35), 0 4px 10px rgba(45,45,42,0.08)",
        fontFamily: SANS,
        color: C.carbon,
        whiteSpace: "nowrap",
        opacity: clamp(p * 1.6, 0, 1),
        transform: `translateY(${(1 - p) * 26 * scale}px) scale(${0.86 + 0.14 * p})`,
        ...style,
      }}
    >
      <div
        style={{
          width: 44 * scale,
          height: 44 * scale,
          borderRadius: "50%",
          background: col,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={icon} size={25 * scale} color="#fff" sw={2.300} />
      </div>
      <div>
        <div style={{ fontSize: 25 * scale, fontWeight: 600, letterSpacing: -0.2 * scale, lineHeight: 1.15 }}>{text}</div>
        {sub ? <div style={{ fontSize: 18 * scale, color: C.gris, marginTop: 2 * scale, fontWeight: 500 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/* ───────────── Texto serif con máscara ───────────── */
export const MaskText: React.FC<{
  lines: string[];
  f: number;
  out?: number;
  size: number;
  color?: string;
  align?: "center" | "left";
  weight?: number;
  stagger?: number;
  colors?: (string | undefined)[];
  style?: React.CSSProperties;
}> = ({ lines, f, out = 1e9, size, color = C.carbon, align = "center", weight = 500, stagger = 5, colors, style }) => (
  <div style={{ fontFamily: SERIF, fontSize: size, fontWeight: weight, color, lineHeight: 1.08, letterSpacing: -size * 0.012, textAlign: align, ...style }}>
    {lines.map((l, i) => {
      const a = tw(f, i * stagger, i * stagger + 24, 0, 1, eout);
      const o = tw(f, out + i * 2, out + i * 2 + 14, 0, 1);
      return (
        <div key={i} style={{ overflow: "hidden", padding: `${size * 0.06}px ${size * 0.05}px ${size * 0.16}px`, marginBottom: -size * 0.2 }}>
          <div style={{ transform: `translateY(${(1 - a) * 112 - o * 112}%)`, opacity: 1 - o * 0.6, whiteSpace: "nowrap", color: colors?.[i] ?? color }}>{l}</div>
        </div>
      );
    })}
  </div>
);

/* ───────────── Logo ───────────── */
export const Logo: React.FC<{ variant?: "color" | "blanco"; h: number; style?: React.CSSProperties }> = ({ variant = "color", h, style }) => (
  <Img src={staticFile(`coopa-horizontal-${variant}.svg`)} style={{ height: h, width: h * (667.68 / 136.89), display: "block", ...style }} />
);

/* ───────────── Modal "Nuevo comprobante" (UI simulada con el estilo de la app) ───────────── */
export const MODAL = { w: 660, h: 566, saveX: 548, saveY: 507 };
export const MT = { ent: [10, 30], monto: [35, 49], pia: 57, medio: 71, press: 88, close: 92 } as const;

const Field: React.FC<{ label: string; focus: boolean; children: React.ReactNode; glow?: number; style?: React.CSSProperties }> = ({
  label,
  focus,
  children,
  glow = 0,
  style,
}) => (
  <div style={style}>
    <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: 1.1, textTransform: "uppercase", color: C.gris, marginBottom: 8 }}>{label}</div>
    <div
      style={{
        height: 54,
        borderRadius: 12,
        border: `1.500px solid ${focus || glow > 0 ? C.verde : C.borde}`,
        boxShadow: focus || glow > 0 ? `0 0 0 ${4 + glow * 3}px rgba(91,112,82,${0.16 + glow * 0.12})` : "none",
        background: "#fff",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        fontSize: 22,
        color: C.carbon,
        fontWeight: 500,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  </div>
);

const Caret: React.FC<{ on: boolean; f: number }> = ({ on, f }) =>
  on ? <span style={{ display: "inline-block", width: 2, height: 26, background: C.verde, marginLeft: 2, opacity: f % 16 < 10 ? 1 : 0.2 }} /> : null;

const Placeholder: React.FC<{ t: string }> = ({ t }) => <span style={{ color: "#B4ACA2", fontWeight: 400 }}>{t}</span>;

export const Modal: React.FC<{ f: number; fps: number; open: number; scale?: number }> = ({ f, open, scale = 1 }) => {
  if (open <= 0.001) return null;
  const ent = "Forrajera del Centro";
  const monto = "$ 91.200,00";
  const tEnt = ent.slice(0, Math.round(tw(f, MT.ent[0], MT.ent[1], 0, ent.length, (t) => t)));
  const tMon = monto.slice(0, Math.round(tw(f, MT.monto[0], MT.monto[1], 0, monto.length, (t) => t)));
  const pPia = tw(f, MT.pia, MT.pia + 10, 0, 1, eout);
  const pMed = tw(f, MT.medio, MT.medio + 10, 0, 1, eout);
  const press = f >= MT.press - 3 && f <= MT.press + 5 ? 1 : 0;
  const ready = tw(f, MT.medio + 6, MT.medio + 14, 0, 1);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: MODAL.w,
        height: MODAL.h,
        marginLeft: -MODAL.w / 2,
        marginTop: -MODAL.h / 2,
        transform: `scale(${scale * (0.9 + 0.1 * open)}) translateY(${(1 - open) * 30}px)`,
        opacity: clamp(open * 1.5, 0, 1),
        background: C.blanco,
        borderRadius: 22,
        border: `1px solid ${C.arena}`,
        boxShadow: "0 50px 100px -24px rgba(45,45,42,0.50), 0 10px 24px rgba(45,45,42,0.12)",
        fontFamily: SANS,
        color: C.carbon,
        overflow: "hidden",
      }}
    >
      <div style={{ height: 78, padding: "0 30px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${C.arena}`, background: C.crema }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Icon name="doc" size={28} color={C.verde} />
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: -0.3 }}>Nuevo comprobante</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ padding: "7px 16px", borderRadius: 100, background: "#FBEDEA", color: "#B4442F", fontSize: 16, fontWeight: 600 }}>Egreso</div>
          <div style={{ padding: "7px 16px", borderRadius: 100, border: `1px solid ${C.borde}`, color: C.gris, fontSize: 16, fontWeight: 500 }}>14/12/2026</div>
        </div>
      </div>
      <div style={{ padding: "24px 30px 0", display: "flex", flexDirection: "column", gap: 18 }}>
        <Field label="Entidad" focus={f >= MT.ent[0] - 4 && f < MT.ent[1] + 4}>
          {tEnt || <Placeholder t="Buscar proveedor o persona…" />}
          <Caret on={f >= MT.ent[0] - 4 && f < MT.ent[1] + 4} f={f} />
        </Field>
        <Field label="Monto" focus={f >= MT.monto[0] - 3 && f < MT.monto[1] + 5}>
          {tMon || <Placeholder t="$ 0,00" />}
          <Caret on={f >= MT.monto[0] - 3 && f < MT.monto[1] + 5} f={f} />
        </Field>
        <div style={{ display: "flex", gap: 18 }}>
          <Field label="Categoría PIA" focus={f >= MT.pia - 5 && f < MT.pia + 12} glow={tw(f, MT.pia, MT.pia + 8) * tw(f, MT.pia + 12, MT.pia + 30, 1, 0)} style={{ flex: 1.25 }}>
            {pPia > 0 ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, opacity: pPia, transform: `translateY(${(1 - pPia) * 10}px)` }}>
                <span style={{ padding: "5px 12px", borderRadius: 8, background: C.verde, color: "#fff", fontWeight: 600, fontSize: 20 }}>S.4.2.a</span>
                <span style={{ color: C.gris, fontSize: 19 }}>Salidas</span>
              </div>
            ) : (
              <Placeholder t="Elegir categoría…" />
            )}
          </Field>
          <Field label="Medio de pago" focus={f >= MT.medio - 5 && f < MT.medio + 10} style={{ flex: 1 }}>
            {pMed > 0 ? (
              <span style={{ padding: "5px 12px", borderRadius: 8, background: "#E8F1FB", color: "#1F5FA8", fontWeight: 500, fontSize: 20, opacity: pMed, transform: `translateY(${(1 - pMed) * 10}px)` }}>
                Transferencia
              </span>
            ) : (
              <Placeholder t="Elegir…" />
            )}
          </Field>
        </div>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 16, color: C.gris, display: "flex", alignItems: "center", gap: 8, opacity: ready }}>
          <Icon name="check" size={18} color={C.verde} sw={2.600} /> Listo para guardar
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ height: 58, padding: "0 26px", borderRadius: 100, border: `1.500px solid ${C.borde}`, display: "flex", alignItems: "center", fontSize: 21, fontWeight: 500 }}>Cancelar</div>
          <div
            style={{
              height: 58,
              width: 164,
              borderRadius: 100,
              background: press ? C.verdeHover : C.verde,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              fontSize: 21,
              fontWeight: 600,
              transform: `scale(${1 - press * 0.05})`,
              boxShadow: `0 ${8 + ready * 6}px ${18 + ready * 10}px -8px rgba(91,112,82,${0.5 + ready * 0.3})`,
            }}
          >
            <Icon name="check" size={22} color="#fff" sw={2.600} /> Guardar
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────────── Toast dentro de la ventana ───────────── */
export const Toast: React.FC<{ p: number; text: string; scale?: number }> = ({ p, text, scale = 1 }) =>
  p <= 0.001 ? null : (
    <div
      style={{
        position: "absolute",
        right: 24 * scale,
        top: 24 * scale,
        transform: `translateY(${(1 - p) * -40 * scale}px)`,
        opacity: clamp(p * 1.5, 0, 1),
        display: "flex",
        alignItems: "center",
        gap: 12 * scale,
        padding: `${14 * scale}px ${22 * scale}px`,
        borderRadius: 14 * scale,
        background: C.carbon,
        color: "#fff",
        fontFamily: SANS,
        fontSize: 21 * scale,
        fontWeight: 500,
        boxShadow: "0 20px 40px -12px rgba(45,45,42,0.5)",
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ width: 28 * scale, height: 28 * scale, borderRadius: "50%", background: C.verde, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="check" size={18 * scale} color="#fff" sw={3} />
      </div>
      {text}
    </div>
  );

/* ───────────── Documento generado ───────────── */
export const DocCard: React.FC<{ title: string; sub: string; p: number; done: number; scale?: number; style?: React.CSSProperties; kind?: "pia" | "libro" }> = ({
  title,
  sub,
  p,
  done,
  scale = 1,
  style,
  kind = "libro",
}) => {
  if (p <= 0.001) return null;
  const w = 380 * scale;
  return (
    <div
      style={{
        width: w,
        padding: 16 * scale,
        borderRadius: 18 * scale,
        background: C.blanco,
        border: `1px solid ${C.arena}`,
        boxShadow: "0 24px 48px -18px rgba(45,45,42,0.32), 0 3px 8px rgba(45,45,42,0.06)",
        display: "flex",
        alignItems: "center",
        gap: 16 * scale,
        fontFamily: SANS,
        opacity: clamp(p * 1.5, 0, 1),
        transform: `translateX(${(1 - p) * 50 * scale}px) scale(${0.92 + 0.08 * p})`,
        ...style,
      }}
    >
      <div style={{ width: 70 * scale, height: 86 * scale, borderRadius: 8 * scale, background: "#fff", border: `1px solid ${C.borde}`, position: "relative", overflow: "hidden", flexShrink: 0 }}>
        <div style={{ height: 16 * scale, background: kind === "pia" ? C.verde : C.terracota, opacity: 0.9 }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ height: 4 * scale, margin: `${7 * scale}px ${8 * scale}px 0`, borderRadius: 4, background: C.arena, width: `${[70, 55, 62, 40, 58][i]}%` }} />
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: SERIF, fontSize: 31 * scale, fontWeight: 600, color: C.carbon, lineHeight: 1.05, whiteSpace: "nowrap" }}>{title}</div>
        <div style={{ fontSize: 17 * scale, color: C.gris, marginTop: 5 * scale, fontWeight: 500, whiteSpace: "nowrap" }}>{sub}</div>
        <div style={{ display: "flex", gap: 6 * scale, marginTop: 9 * scale }}>
          {["PDF", "Excel"].map((t) => (
            <span key={t} style={{ fontSize: 13 * scale, fontWeight: 600, letterSpacing: 0.5, padding: `${3 * scale}px ${9 * scale}px`, borderRadius: 6 * scale, background: C.crema, color: C.verdeHover }}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div
        style={{
          width: 38 * scale,
          height: 38 * scale,
          borderRadius: "50%",
          background: C.verde,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${done})`,
          flexShrink: 0,
        }}
      >
        <Icon name="check" size={23 * scale} color="#fff" sw={2.800} />
      </div>
    </div>
  );
};

/* ───────────── Botón píldora ───────────── */
export const Pill: React.FC<{ text: string; icon?: Parameters<typeof Icon>[0]["name"]; solid?: boolean; scale?: number; press?: number; style?: React.CSSProperties }> = ({
  text,
  icon,
  solid = true,
  scale = 1,
  press = 0,
  style,
}) => (
  <div
    style={{
      height: 60 * scale,
      padding: `0 ${26 * scale}px`,
      borderRadius: 100,
      background: solid ? (press > 0.5 ? C.verdeHover : C.verde) : C.blanco,
      border: solid ? "none" : `1.500px solid ${C.borde}`,
      color: solid ? "#fff" : C.carbon,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10 * scale,
      fontFamily: SANS,
      fontSize: 22 * scale,
      fontWeight: 600,
      whiteSpace: "nowrap",
      transform: `scale(${1 - press * 0.05})`,
      boxShadow: solid ? "0 14px 26px -10px rgba(91,112,82,0.7)" : "0 8px 18px -10px rgba(45,45,42,0.25)",
      ...style,
    }}
  >
    {icon ? <Icon name={icon} size={24 * scale} color={solid ? "#fff" : C.verde} sw={2.300} /> : null}
    {text}
  </div>
);
