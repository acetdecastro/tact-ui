import { Examples } from "../../../docs/Examples";
export const metadata = { title: "Examples" };
export default function Page() {
  return (
    <main id="main" className="guide-home guide-example-index">
      <h1>Examples</h1>
      <p>Drag the bookmark, select a month or complete a task. Open a full example to try the rest.</p>
      <Examples showGuides />
    </main>
  );
}
