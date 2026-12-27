import { Skeleton } from "@tact-ui/react";
import { Suspense } from "react";
import { Relay } from "../../../relay/Relay";
import { RelayMark } from "../../../relay/RelayMark";
import "../../../relay/relay.css";

export const metadata = { title: "Relay · Project management" };

export default function Page() {
  const loading = (
    <main id="main" className="relay-loading" aria-busy="true">
      <RelayMark />
      <span>Opening Relay…</span>
      <Skeleton width="min(18rem,75vw)" shape="block" />
      <Skeleton width="min(18rem,75vw)" shape="block" />
      <noscript>Enable JavaScript to try this interactive demo.</noscript>
    </main>
  );
  return (
    <div className="relay">
      <Suspense fallback={loading}>
        <Relay fallback={loading} />
      </Suspense>
    </div>
  );
}
