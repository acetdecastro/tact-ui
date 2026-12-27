import Link from "next/link";
import { ArrowRightIcon, Button } from "@tact-ui/react";
import { SearchKeys } from "../../docs/Navigation";
import { Examples, Install } from "../../docs/Intro";
import { FirstComponent } from "../../docs/First";

export default function Home() {
  return (
    <main id="main" className="guide-home">
      <section className="guide-hero">
        <div>
          <h1>
            Quiet interfaces.
            <br />
            Tangible interactions.
          </h1>
          <p>A React design system for independent products.</p>
          <Button render={<Link role="link" href="/docs/getting-started" />} nativeButton={false}>
            Get started <ArrowRightIcon />
          </Button>
        </div>
        <SearchKeys />
      </section>
      <section className="guide-feature">
        <h2>Examples</h2>
        <Examples />
      </section>
      <div className="guide-quick">
        <section>
          <h2>Local installation</h2>
          <Install />
        </section>
        <section>
          <h2>First component</h2>
          <FirstComponent />
        </section>
      </div>
    </main>
  );
}
