"use client";
import { useState } from "react";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { scheduleSpanShort } from "@/lib/calendar";
import { theme } from "@/lib/theme";
import { facets, orbit, orbitPoint, pixels, NODE_ANGLE } from "../branding/geometry";
import { Emblem } from "../branding/Emblem";

function passSerial(name: string, role: string): string {
  const input = `${name.trim().toUpperCase() || "ALGORIX"}::${role.toUpperCase()}`;
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `AX27-${((h >>> 0) % 65536).toString(16).toUpperCase().padStart(4, "0")}`;
}

function drawEmblemOnCanvas(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const scale = size / 200;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const { cx, cy, rx, ry, tilt } = orbit;
  const tiltRad = (tilt * Math.PI) / 180;

  // Back orbit half
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
  const backGrad = ctx.createLinearGradient(-rx, 0, rx, 0);
  backGrad.addColorStop(0, "rgba(200,255,61,0.45)");
  backGrad.addColorStop(0.65, "rgba(245,245,247,0.4)");
  backGrad.addColorStop(1, "rgba(161,161,170,0.35)");
  ctx.strokeStyle = backGrad;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();

  // Faceted A polygons (exact approved geometry.ts coordinates)
  ctx.lineJoin = "round";
  for (const f of facets) {
    ctx.beginPath();
    f.points.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = f.fill;
    ctx.fill();
    ctx.strokeStyle = "#08080a";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Front orbit half with dark separation stroke
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
  ctx.strokeStyle = "#08080a";
  ctx.lineWidth = 7.5;
  ctx.stroke();

  const frontGrad = ctx.createLinearGradient(-rx, 0, rx, 0);
  frontGrad.addColorStop(0, theme.accent);
  frontGrad.addColorStop(0.65, theme.ink);
  frontGrad.addColorStop(1, "#a1a1aa");
  ctx.strokeStyle = frontGrad;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();

  // Orbital pulse node
  const [nx, ny] = orbitPoint(NODE_ANGLE);
  ctx.beginPath();
  ctx.arc(nx, ny, 11, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(200,255,61,0.22)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(nx, ny, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = theme.accent;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = "#050506";
  ctx.fill();

  // Pixel fragments
  for (const p of pixels) {
    ctx.fillStyle = p.fill;
    ctx.fillRect(p.x, p.y, p.s, p.s);
  }

  ctx.restore();
}

function Barcode({ serial }: { serial: string }) {
  const bars = Array.from({ length: 22 }, (_, i) => {
    const code = serial.charCodeAt(i % serial.length) + i * 7;
    return (code % 3) === 0 ? 2 : 1;
  });
  return (
    <svg viewBox="0 0 66 16" className="h-3.5 w-auto opacity-70" aria-hidden>
      {bars.map((w, i) => (
        <rect key={i} x={i * 3} y={0} width={w} height={16} fill={i % 9 === 0 ? theme.accent : "#f5f5f7"} />
      ))}
    </svg>
  );
}

/** Interactive metallic ALGORIX'27 Team Pass preview & high-craft matching Canvas PNG exporter. */
export function TeamPass() {
  const [team, setTeam] = useState("");
  const [role, setRole] = useState<"Builder" | "Architect" | "Designer">("Builder");
  const displayName = team.trim() || "YOUR TEAM NAME";
  const span = scheduleSpanShort(schedule);
  const serial = passSerial(displayName, role);

  const downloadPng = async () => {
    await document.fonts?.ready;
    const W = 1280, H = 800;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1. Rich obsidian brushed gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#141418");
    bg.addColorStop(0.5, "#070709");
    bg.addColorStop(1, "#0f0f13");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle Signal Lime atmospheric wash top-right + titanium wash bottom-left
    const gLime = ctx.createRadialGradient(W * 0.84, H * 0.16, 10, W * 0.84, H * 0.16, 620);
    gLime.addColorStop(0, "rgba(200,255,61,0.16)");
    gLime.addColorStop(0.55, "rgba(200,255,61,0.04)");
    gLime.addColorStop(1, "rgba(200,255,61,0)");
    ctx.fillStyle = gLime;
    ctx.fillRect(0, 0, W, H);

    const gWhite = ctx.createRadialGradient(W * 0.12, H * 0.85, 10, W * 0.12, H * 0.85, 520);
    gWhite.addColorStop(0, "rgba(255,255,255,0.06)");
    gWhite.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gWhite;
    ctx.fillRect(0, 0, W, H);

    // 3. Architectural 56px hairline grid
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let gx = 40; gx < W; gx += 56) {
      ctx.beginPath(); ctx.moveTo(gx, 40); ctx.lineTo(gx, H - 40); ctx.stroke();
    }
    for (let gy = 40; gy < H; gy += 56) {
      ctx.beginPath(); ctx.moveTo(40, gy); ctx.lineTo(W - 40, gy); ctx.stroke();
    }

    // 4. Outer hairline frame + top lime edge strip + corner crosshair ticks
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    ctx.fillStyle = theme.accent;
    ctx.fillRect(36, 36, 260, 3);

    const corners: [number, number, number, number][] = [
      [36, 36, 1, 1], [W - 36, 36, -1, 1], [36, H - 36, 1, -1], [W - 36, H - 36, -1, -1],
    ];
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 2.5;
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * 22, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * 22);
      ctx.stroke();
    }

    // 5. Top bar metadata
    ctx.fillStyle = theme.accent;
    ctx.font = `500 18px "JetBrains Mono Variable", monospace`;
    ctx.fillText("●  ALGORIX'27  //  DIGITAL TEAM PASS", 84, 108);

    ctx.fillStyle = theme.muted;
    ctx.font = `500 16px "JetBrains Mono Variable", monospace`;
    ctx.fillText(`ID: ${serial}   ·   PREVIEW — NOT AN OFFICIAL TICKET`, 84, 140);

    // 6. Real approved faceted titanium emblem + orbit (right focal point)
    drawEmblemOnCanvas(ctx, W - 368, 128, 286);

    // 7. Role pill badge
    const roleText = role.toUpperCase();
    ctx.font = `600 16px "JetBrains Mono Variable", monospace`;
    const pillW = ctx.measureText(roleText).width + 36;
    ctx.fillStyle = "rgba(200,255,61,0.12)";
    ctx.fillRect(84, 248, pillW, 38);
    ctx.strokeStyle = "rgba(200,255,61,0.5)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(84, 248, pillW, 38);
    ctx.fillStyle = theme.accent;
    ctx.fillText(roleText, 102, 273);

    ctx.fillStyle = theme.muted;
    ctx.font = `500 16px "JetBrains Mono Variable", monospace`;
    ctx.fillText(`TEAM OF 0${event.teamSize}   ·   ${event.organiserShort.toUpperCase()}`, 84 + pillW + 22, 273);

    // 8. Team Name headline (dynamically sized to stay ultra-crisp)
    const cleanName = displayName.slice(0, 24).toUpperCase();
    const maxNameWidth = 760;
    let nameSize = cleanName.length > 14 ? 58 : 74;
    ctx.font = `500 ${nameSize}px "Instrument Sans Variable", system-ui, sans-serif`;
    while (ctx.measureText(cleanName).width > maxNameWidth && nameSize > 38) {
      nameSize -= 4;
      ctx.font = `500 ${nameSize}px "Instrument Sans Variable", system-ui, sans-serif`;
    }
    ctx.fillStyle = theme.ink;
    ctx.fillText(cleanName, 84, 382);

    // 9. Italic Instrument Serif tagline
    ctx.fillStyle = theme.steel;
    ctx.font = `italic 400 32px "Instrument Serif", Georgia, serif`;
    ctx.fillText("Beyond the algorithm.", 84, 434);

    // 10. Lower divider rule
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(84, 578);
    ctx.lineTo(W - 84, 578);
    ctx.stroke();

    // 11. Crisp bottom 4-column metadata grid
    const meta: [string, string][] = [
      ["DATES", span],
      ["FORMAT", "IN-PERSON"],
      ["HOST", event.organiserShort.toUpperCase()],
      ["CAMPUS", event.campus.toUpperCase()],
    ];
    meta.forEach(([k, v], i) => {
      const mx = 84 + i * 224;
      ctx.fillStyle = theme.muted;
      ctx.font = `500 13px "JetBrains Mono Variable", monospace`;
      ctx.fillText(k, mx, 624);
      ctx.fillStyle = theme.ink;
      ctx.font = `500 20px "JetBrains Mono Variable", monospace`;
      ctx.fillText(v, mx, 656);
    });

    // 12. Subtle barcode strip right bottom
    const bx = W - 264;
    for (let i = 0; i < 30; i++) {
      const code = serial.charCodeAt(i % serial.length) + i * 7;
      const bw = code % 3 === 0 ? 4 : 2;
      ctx.fillStyle = i % 10 === 0 ? theme.accent : "rgba(245,245,247,0.78)";
      ctx.fillRect(bx + i * 6, 616, bw, 42);
    }

    // 13. Institution line
    ctx.fillStyle = theme.muted;
    ctx.font = `400 16px "Instrument Sans Variable", system-ui, sans-serif`;
    ctx.fillText(event.institution, 84, 720);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "algorix27-team-pass.png";
    a.click();
  };

  return (
    <div className="bento-cell p-6 sm:p-9" data-spotlight>
      <div className="grid items-center gap-9 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-rule" aria-hidden />
            Preview badge
          </p>
          <h2 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-ink">
            Generate your Team Pass
          </h2>
          <p className="mt-2 max-w-md text-sm text-steel">
            Shareable card rendered locally in your browser with the real emblem and typography. This preview is for fun and does not replace official registration.
          </p>
          <div className="mt-6 grid max-w-sm gap-4">
            <label className="grid gap-1.5">
              <span className="mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">Team name</span>
              <input
                type="text"
                maxLength={24}
                className="field-input"
                placeholder="e.g. Null Pointers"
                value={team}
                onChange={(e) => setTeam(e.target.value)}
              />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Role">
              {(["Builder", "Architect", "Designer"] as const).map((r) => (
                <button key={r} type="button" className="chip" aria-pressed={role === r} onClick={() => setRole(r)}>
                  {r}
                </button>
              ))}
            </div>
            <div className="mt-1">
              <button type="button" className="btn btn-small" onClick={downloadPng}>
                Download Pass PNG
              </button>
            </div>
          </div>
        </div>

        {/* Full-proportion metallic preview card matching exported PNG 1:1 */}
        <div className="pass-card mx-auto w-full lg:mx-0 lg:ml-auto" data-tilt aria-label={`Preview pass for ${displayName}`}>
          <div className="pass-grid-bg" aria-hidden />
          <span className="pass-corner tl" aria-hidden />
          <span className="pass-corner tr" aria-hidden />
          <span className="pass-corner bl" aria-hidden />
          <span className="pass-corner br" aria-hidden />

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 mono text-[0.64rem] uppercase tracking-[0.12em] text-accent">
                <span className="live-dot accent" aria-hidden />
                ALGORIX&apos;27 // PASS
              </p>
              <p className="mono mt-1 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
                ID {serial} · Preview
              </p>
            </div>
            <Emblem idPrefix="pass" className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
          </div>

          <div className="relative z-10 my-2">
            <span className="pass-role-pill">{role}</span>
            <p className="mt-2.5 font-display text-[clamp(1.45rem,2.5vw,2rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink uppercase break-words">
              {displayName}
            </p>
            <p className="serif-accent mt-1 text-base text-steel">Beyond the algorithm.</p>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-3 border-t border-white/12 pt-3.5">
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <div>
                <p className="mono text-[0.55rem] uppercase tracking-[0.1em] text-muted">Dates</p>
                <p className="mono text-[0.68rem] text-ink">{span}</p>
              </div>
              <div>
                <p className="mono text-[0.55rem] uppercase tracking-[0.1em] text-muted">Team</p>
                <p className="mono text-[0.68rem] text-ink">0{event.teamSize} · In-person</p>
              </div>
            </div>
            <Barcode serial={serial} />
          </div>
        </div>
      </div>
    </div>
  );
}
