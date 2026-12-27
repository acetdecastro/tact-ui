import "@tact-ui/react/fonts.css";
import "./globals.css";
import "@tact-ui/react/styles.css";
import { PageScrollbar } from "../components/PageScrollbar";
export const metadata = {
  title: { default: "tact-ui", template: "%s · tact-ui" },
  description: "A design system for independent products.",
};
const appearance = `try { const theme=localStorage.getItem('tact-theme'); if(theme==='dark'||theme==='light') document.documentElement.dataset.tactTheme=theme } catch {}`;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="tact-scrollbar" suppressHydrationWarning>
      <head>
        <script>{appearance}</script>
      </head>
      <body>
        <PageScrollbar />
        <a className="skip-main" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
