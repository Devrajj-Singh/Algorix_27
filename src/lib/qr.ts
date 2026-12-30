import QRCode from "qrcode";

/** Error correction Q (25%) and the standard 4-module quiet zone, black on white. */
export const QR_OPTIONS = {
  errorCorrectionLevel: "Q" as const,
  margin: 4,
  color: { dark: "#000000ff", light: "#ffffffff" },
};

export async function makeQr(url: string) {
  const svg = await QRCode.toString(url, { ...QR_OPTIONS, type: "svg" });
  const png = await QRCode.toDataURL(url, { ...QR_OPTIONS, width: 1024 });
  return { svg, png };
}
