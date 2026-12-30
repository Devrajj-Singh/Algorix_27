"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { basePath, siteUrl } from "@/lib/asset";
import { useAuthStatus } from "@/hooks/useAuthStatus";
import { renderCampusPosterPng, triggerDataUrlDownload } from "@/lib/pass-render";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { RegistrationPublicStatus } from "@/lib/team-validation";

/**
 * Generates a live QR code pointing to THIS site's own /register/ page,
 * plus an A4 printable campus poster PNG exporter and live Supabase open/closed badge.
 */
export function RegistrationQrCard({ compact = false }: { compact?: boolean }) {
  const authStatus = useAuthStatus();
  const fallbackUrl = siteUrl ? `${siteUrl}${basePath}/register/` : "";
  const [targetUrl, setTargetUrl] = useState(fallbackUrl);
  const [qrSvg, setQrSvg] = useState<string>("");
  const [status, setStatus] = useState<RegistrationPublicStatus | null>(null);
  const [posterBusy, setPosterBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const resolved = fallbackUrl || `${window.location.origin}${basePath}/register/`;
    QRCode.toString(resolved, {
      errorCorrectionLevel: "Q",
      margin: 3,
      type: "svg",
      color: { dark: "#050506ff", light: "#ffffffff" },
    }).then((svg) => {
      if (!active) return;
      setTargetUrl(resolved);
      setQrSvg(svg);
    }).catch(() => {});

    const sb = getSupabaseClient();
    if (sb) {
      sb.rpc("get_registration_public_status").then(({ data, error }) => {
        if (active && !error && data) setStatus(data as RegistrationPublicStatus);
      });
    }
    return () => { active = false; };
  }, [fallbackUrl]);

  const downloadQr = async () => {
    if (!targetUrl) return;
    const png = await QRCode.toDataURL(targetUrl, {
      errorCorrectionLevel: "Q",
      margin: 4,
      width: 1024,
      color: { dark: "#050506ff", light: "#ffffffff" },
    });
    triggerDataUrlDownload(png, "algorix27-register-qr.png");
  };

  const downloadPoster = async () => {
    if (!targetUrl || posterBusy) return;
    setPosterBusy(true);
    try {
      const png = await renderCampusPosterPng(targetUrl);
      if (png) triggerDataUrlDownload(png, "algorix27-a4-poster.png");
    } finally {
      setPosterBusy(false);
    }
  };

  const badge = !isSupabaseConfigured
    ? { dot: "warn", text: "PORTAL READY · SETUP PENDING" }
    : status === null
      ? { dot: "", text: "CHECKING STATUS" }
      : status.is_full
        ? { dot: "warn", text: "CAPACITY REACHED" }
        : status.registration_open
          ? { dot: "accent pulse-dot", text: "REGISTRATION OPEN" }
          : { dot: "", text: "REGISTRATION CLOSED" };

  return (
    <div className="register-panel" data-spotlight>
      <div
        className={`qr-slot ${qrSvg ? "is-live" : ""}`}
        role="img"
        aria-label={targetUrl ? `QR code linking to ${targetUrl}` : "Registration page QR code"}
        dangerouslySetInnerHTML={qrSvg ? { __html: qrSvg } : undefined}
      >
        {!qrSvg ? <span>Loading QR...</span> : undefined}
      </div>

      <div>
        <p className="status">
          <span className={`live-dot ${badge.dot}`} aria-hidden />
          {badge.text}
        </p>
        <p className="mt-3 text-xl font-medium tracking-[-0.02em] text-ink">
          Scan to open the native registration portal.
        </p>
        <p className="mt-2 text-sm text-steel">
          One leader registers all 3 teammates and instantly downloads all 3 individualized official Team Passes.
          {status && status.max_teams
            ? ` (${status.current_count} / ${status.max_teams} teams registered)`
            : status && status.current_count > 0
              ? ` (${status.current_count} ${status.current_count === 1 ? "team" : "teams"} registered)`
              : ""}
        </p>
        {status?.notice && (
          <p className="mt-2.5 border-l-2 border-accent pl-3 text-xs text-ink">{status.notice}</p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!compact && (
            <a href={`${basePath}/register/`} className={`btn btn-small ${authStatus === "registered" ? "btn-accent" : ""}`}>
              {authStatus === "registered"
                ? "View my passes"
                : authStatus === "signed_in"
                  ? "Finish registration"
                  : "Open registration"}{" "}
              <span className="arrow" aria-hidden>→</span>
            </a>
          )}
          <button type="button" className="btn btn-ghost btn-small" onClick={downloadQr} disabled={!targetUrl}>
            Download QR PNG
          </button>
          <button type="button" className="btn btn-ghost btn-small" onClick={downloadPoster} disabled={!targetUrl || posterBusy}>
            {posterBusy ? "Rendering A4..." : "A4 Poster PNG"}
          </button>
        </div>
        {targetUrl && <p className="mt-3 break-all mono text-[0.68rem] text-muted">{targetUrl}</p>}
      </div>
    </div>
  );
}
