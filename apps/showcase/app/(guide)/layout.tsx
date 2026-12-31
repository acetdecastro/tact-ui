import "@fontsource-variable/geist-mono";
import { searchData } from "../../docs/catalog";
import { Navigation } from "../../docs/Navigation";
import "../../docs/guide.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="guide">
      <Navigation searchData={searchData} />
      {children}
    </div>
  );
}
