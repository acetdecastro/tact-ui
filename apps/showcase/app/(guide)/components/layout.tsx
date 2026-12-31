import { GuideLinks } from "../../../docs/Navigation";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="guide-sheet">
      <GuideLinks />
      <main>{children}</main>
    </div>
  );
}
