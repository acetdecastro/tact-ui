import { GuideLinks } from "../../../docs/Navigation";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="guide-sheet">
      <GuideLinks />
      {children}
    </main>
  );
}
