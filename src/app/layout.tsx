import type { Metadata, Viewport } from "next";
import "@fontsource-variable/instrument-sans";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/jetbrains-mono";
import "@/styles/globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Notices } from "@/components/ui/Notices";
import { Interactions } from "@/components/motion/Interactions";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { theme } from "@/lib/theme";

export const metadata: Metadata = {
  title: { default: "ALGORIX'27", template: "%s | ALGORIX'27" },
};
export const viewport: Viewport = { themeColor: theme.canvas, colorScheme: "dark" };

/** Pre-paint preference restore prevents motion/quality flash on reload without hurting hydration. */
const PREFS_SCRIPT = `(function(){try{var d=document.documentElement;var m=localStorage.getItem("algorix-motion");if(m==="reduced"||m==="full")d.dataset.motion=m;var q=localStorage.getItem("algorix-quality");if(q==="high"||q==="lite"||q==="auto")d.dataset.quality=q;}catch(e){}})();`;
const CF_WEB_ANALYTICS_TOKEN = (process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN ?? "").trim();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
        {CF_WEB_ANALYTICS_TOKEN && (
          <script
            type="module"
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: CF_WEB_ANALYTICS_TOKEN })}
          />
        )}
      </head>
      <body>
        <div className="grain-layer" aria-hidden />
        <a href="#main" className="skip-link">Skip to content</a>
        <SmoothScroll>
          <Header />
          <main id="main" tabIndex={-1}><Notices />{children}</main>
          <Footer />
        </SmoothScroll>
        <CommandPalette />
        <Interactions />
      </body>
    </html>
  );
}
