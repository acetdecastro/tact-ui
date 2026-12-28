import "@fontsource-variable/geist-mono";
import { destinations } from "../../docs/catalog";
import { Navigation } from "../../docs/Navigation";
import "../../docs/guide.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="guide">
      <Navigation destinations={destinations} />
      {children}
    </div>
  );
}
