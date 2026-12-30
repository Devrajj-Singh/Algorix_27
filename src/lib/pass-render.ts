import QRCode from "qrcode";
import { event } from "@/config/event";
import { schedule } from "@/config/schedule";
import { scheduleSpanShort } from "@/lib/calendar";
import { theme } from "@/lib/theme";
import { facets, orbit, orbitPoint, pixels, NODE_ANGLE } from "@/components/branding/geometry";

export interface MemberPassData {
  teamCode: string;
  teamName: string;
  memberName: string;
  rollNumber: string;
  department: string;
  yearOfStudy: string;
  passRole: string;
  slot: 1 | 2 | 3;
  isLeader: boolean;
  official?: boolean;
}

/** Deterministic serial for preview-only passes before official Supabase registration. */
export function passSerial(name: string, role: string): string {
  const input = `${name.trim().toUpperCase() || "ALGORIX"}::${role.toUpperCase()}`;
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `AX27-${((h >>> 0) % 65536).toString(16).toUpperCase().padStart(4, "0")}`;
}

export function drawEmblemOnCanvas(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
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

  for (const p of pixels) {
    ctx.fillStyle = p.fill;
    ctx.fillRect(p.x, p.y, p.s, p.s);
  }
  ctx.restore();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, startSize: number, minSize: number, weight: number, family: string): number {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 3;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

/** Render a 1280x800 Obsidian Monograph pass PNG (client-only, zero Supabase Storage egress). */
export async function renderMemberPassPng(data: MemberPassData): Promise<string> {
  await document.fonts?.ready;
  const W = 1280, H = 800;
  const span = scheduleSpanShort(schedule);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#141418");
  bg.addColorStop(0.5, "#070709");
  bg.addColorStop(1, "#0f0f13");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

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

  // Subtle 56px grid
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  for (let gx = 40; gx < W; gx += 56) { ctx.beginPath(); ctx.moveTo(gx, 40); ctx.lineTo(gx, H - 40); ctx.stroke(); }
  for (let gy = 40; gy < H; gy += 56) { ctx.beginPath(); ctx.moveTo(40, gy); ctx.lineTo(W - 40, gy); ctx.stroke(); }

  // Frame & corners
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
    ctx.moveTo(cx + dx * 22, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * 22);
    ctx.stroke();
  }

  // Header
  ctx.fillStyle = theme.accent;
  ctx.font = `500 18px "JetBrains Mono Variable", monospace`;
  ctx.fillText(
    data.official ? "●  ALGORIX'27  //  OFFICIAL TEAM PASS" : "●  ALGORIX'27  //  PREVIEW PASS",
    84, 108,
  );

  ctx.fillStyle = theme.muted;
  ctx.font = `500 15px "JetBrains Mono Variable", monospace`;
  ctx.fillText(
    data.official
      ? `CODE: ${data.teamCode}   ·   MEMBER 0${data.slot} OF 03${data.isLeader ? "   ·   LEADER" : ""}`
      : `ID: ${data.teamCode}   ·   PREVIEW — NOT AN OFFICIAL TICKET`,
    84, 138,
  );

  // Real approved emblem
  drawEmblemOnCanvas(ctx, W - 368, 120, 280);

  // Role badge
  const roleLabel = (data.isLeader ? `LEADER · ${data.passRole}` : data.passRole).toUpperCase();
  ctx.font = `600 15px "JetBrains Mono Variable", monospace`;
  const pillW = ctx.measureText(roleLabel).width + 36;
  ctx.fillStyle = "rgba(200,255,61,0.12)";
  ctx.fillRect(84, 224, pillW, 38);
  ctx.strokeStyle = "rgba(200,255,61,0.5)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(84, 224, pillW, 38);
  ctx.fillStyle = theme.accent;
  ctx.fillText(roleLabel, 102, 249);

  // Member name (primary hero line on official pass)
  const displayPrimary = data.memberName.trim().toUpperCase();
  fitText(ctx, displayPrimary, 760, 68, 36, 500, `"Instrument Sans Variable", system-ui, sans-serif`);
  ctx.fillStyle = theme.ink;
  ctx.fillText(displayPrimary, 84, 344);

  // Team line + department/roll
  ctx.fillStyle = "#d4d4d8";
  fitText(ctx, `TEAM: ${data.teamName.toUpperCase()}`, 760, 26, 18, 500, `"JetBrains Mono Variable", monospace`);
  ctx.fillText(`TEAM: ${data.teamName.toUpperCase()}`, 84, 392);

  if (data.rollNumber || data.department) {
    const metaLine = [data.rollNumber, data.department, data.yearOfStudy].filter(Boolean).join("  ·  ").toUpperCase();
    ctx.fillStyle = theme.steel;
    fitText(ctx, metaLine, 760, 19, 12, 400, `"JetBrains Mono Variable", monospace`);
    ctx.fillText(metaLine, 84, 428);
  }

  ctx.fillStyle = theme.steel;
  ctx.font = `italic 400 30px "Instrument Serif", Georgia, serif`;
  ctx.fillText("Beyond the algorithm.", 84, 476);

  // Divider
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(84, 558);
  ctx.lineTo(W - 84, 558);
  ctx.stroke();

  // Bottom metadata
  const meta: [string, string][] = [
    ["DATES", span],
    ["FORMAT", "IN-PERSON"],
    ["HOST", event.organiserShort.toUpperCase()],
    ["CAMPUS", event.campus.toUpperCase()],
  ];
  meta.forEach(([k, v], i) => {
    const mx = 84 + i * 212;
    ctx.fillStyle = theme.muted;
    ctx.font = `500 13px "JetBrains Mono Variable", monospace`;
    ctx.fillText(k, mx, 614);
    ctx.fillStyle = theme.ink;
    ctx.font = `500 19px "JetBrains Mono Variable", monospace`;
    ctx.fillText(v, mx, 646);
  });

  // Official passes embed a real scannable QR code carrying the team code for check-in desk verification.
  if (data.official) {
    const qrPayload = `${data.teamCode}`;
    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: "Q",
      margin: 2,
      width: 240,
      color: { dark: "#050506ff", light: "#ffffffff" },
    });
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("QR decode failed"));
      img.src = qrDataUrl;
    });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(W - 252, 578, 168, 168);
    ctx.drawImage(img, W - 252, 578, 168, 168);
  } else {
    // Barcode strip for preview passes
    const bx = W - 264;
    for (let i = 0; i < 30; i++) {
      const code = data.teamCode.charCodeAt(i % data.teamCode.length) + i * 7;
      const bw = code % 3 === 0 ? 4 : 2;
      ctx.fillStyle = i % 10 === 0 ? theme.accent : "rgba(245,245,247,0.78)";
      ctx.fillRect(bx + i * 6, 606, bw, 44);
    }
  }

  ctx.fillStyle = theme.muted;
  ctx.font = `400 16px "Instrument Sans Variable", system-ui, sans-serif`;
  ctx.fillText(event.institution, 84, 720);

  return canvas.toDataURL("image/png");
}

/** Render a print-ready A4 portrait (1240x1754 @150dpi) campus poster PNG with live registration QR. */
export async function renderCampusPosterPng(registrationUrl: string): Promise<string> {
  await document.fonts?.ready;
  const W = 1240, H = 1754;
  const span = scheduleSpanShort(schedule);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = theme.canvas;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.5, H * 0.25, 20, W * 0.5, H * 0.25, 760);
  glow.addColorStop(0, "rgba(200,255,61,0.14)");
  glow.addColorStop(1, "rgba(200,255,61,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid
  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 1;
  for (let gx = 48; gx < W; gx += 64) { ctx.beginPath(); ctx.moveTo(gx, 48); ctx.lineTo(gx, H - 48); ctx.stroke(); }
  for (let gy = 48; gy < H; gy += 64) { ctx.beginPath(); ctx.moveTo(48, gy); ctx.lineTo(W - 48, gy); ctx.stroke(); }

  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.fillStyle = theme.accent;
  ctx.fillRect(48, 48, 340, 6);

  ctx.fillStyle = theme.accent;
  ctx.font = `500 22px "JetBrains Mono Variable", monospace`;
  ctx.textAlign = "center";
  ctx.fillText(`●  ${event.organiserShort.toUpperCase()}  ·  ${event.campus.toUpperCase()}`, W / 2, 132);

  drawEmblemOnCanvas(ctx, W / 2 - 190, 180, 380);

  ctx.fillStyle = theme.ink;
  ctx.font = `500 112px "Instrument Sans Variable", system-ui, sans-serif`;
  ctx.fillText("ALGORIX'27", W / 2, 680);

  ctx.fillStyle = theme.steel;
  ctx.font = `italic 400 50px "Instrument Serif", Georgia, serif`;
  ctx.fillText("Beyond the algorithm.", W / 2, 750);

  // Details bar
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath(); ctx.moveTo(140, 816); ctx.lineTo(W - 140, 816); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(140, 916); ctx.lineTo(W - 140, 916); ctx.stroke();

  ctx.fillStyle = theme.ink;
  ctx.font = `500 28px "JetBrains Mono Variable", monospace`;
  ctx.fillText(`${span}   ·   TEAMS OF 0${event.teamSize}   ·   IN-PERSON`, W / 2, 876);

  // Big scannable QR card
  const qrDataUrl = await QRCode.toDataURL(registrationUrl, {
    errorCorrectionLevel: "Q",
    margin: 3,
    width: 460,
    color: { dark: "#050506ff", light: "#ffffffff" },
  });
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Poster QR failed"));
    img.src = qrDataUrl;
  });

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(W / 2 - 250, 980, 500, 500);
  ctx.drawImage(img, W / 2 - 230, 1000, 460, 460);

  ctx.fillStyle = theme.accent;
  ctx.font = `600 28px "JetBrains Mono Variable", monospace`;
  ctx.fillText("SCAN TO REGISTER YOUR TEAM", W / 2, 1546);

  ctx.fillStyle = theme.muted;
  ctx.font = `400 22px "JetBrains Mono Variable", monospace`;
  ctx.fillText(registrationUrl, W / 2, 1592);

  ctx.fillStyle = theme.steel;
  ctx.font = `400 24px "Instrument Sans Variable", system-ui, sans-serif`;
  ctx.fillText(event.institution, W / 2, 1656);

  return canvas.toDataURL("image/png");
}

export function triggerDataUrlDownload(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}
