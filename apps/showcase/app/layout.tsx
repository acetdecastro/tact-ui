import "@tact-ui/react/fonts.css";
import "./globals.css";
import "@tact-ui/react/styles.css";
import { productThemes, type ProductThemeName } from "@tact-ui/tokens";
import { DocumentScrollbar } from "./DocumentScrollbar";
import type { CSSProperties } from "react";

// Keep product details in sync with the presets without replacing the visitor's
// density, corner or type settings. Resolve the color at its point of use.
function accent(product: ProductThemeName) {
  const { light, dark } = productThemes[product].accent;
  return `light-dark(${light}, ${dark})`;
}
const productAccents = {
  "--folio-accent": accent("folio-v1"),
  "--ledger-accent": accent("ledger-v1"),
  "--relay-accent": accent("relay-v1"),
} as CSSProperties;

export const metadata = {
  title: { default: "tact-ui", template: "%s · tact-ui" },
  description: "A design system for independent products.",
};
const appearance = `try { const theme=localStorage.getItem('tact-theme'); if(theme==='dark'||theme==='light') document.documentElement.dataset.tactTheme=theme;
const corners=localStorage.getItem('tact-corners');
if(['sharp','crisp','round','soft'].includes(corners)) document.documentElement.dataset.tactCorners=corners } catch {}`;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="tact-scrollbar" data-tact-scroll="idle" suppressHydrationWarning>
      <head>
        <script>{appearance}</script>
      </head>
      <body style={productAccents}>
        <DocumentScrollbar />
        <a className="skip-main" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
