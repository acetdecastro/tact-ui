import Link from "next/link";
import { ArrowRightIcon, Button } from "@tact-ui/react";
import { GuideLink } from "../../docs/GuideLink";
import { SearchKeys } from "../../docs/Navigation";
import { Examples } from "../../docs/Examples";
import { Install } from "../../docs/Install";
import { FirstComponent } from "../../docs/First";
import { allComponents } from "../../docs/routes";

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
          <p>A React design system built on Base UI.</p>
          <div className="guide-start">
            <Button render={<Link role="link" href="/docs/getting-started" />} nativeButton={false}>
              Get started <ArrowRightIcon />
            </Button>
            <GuideLink href="/components">Browse {allComponents.length} components</GuideLink>
          </div>
        </div>
        <SearchKeys />
      </section>
      <section className="guide-feature">
        <div className="guide-feature-title">
          <h2>Live examples</h2>
          <p>Drag the bookmark, select a month or complete a task.</p>
        </div>
        <Examples />
      </section>
      <div className="guide-quick">
        <section>
          <h2>Install from GitHub</h2>
          <p>
            Use Node 24, npm 11 and Git. Omit <code>--skill</code> for the library alone.
          </p>
          <Install compact />
          <GuideLink className="guide-install-link" href="/docs/installation">
            Full installation guide <ArrowRightIcon size={16} />
          </GuideLink>
        </section>
        <section>
          <h2>First component</h2>
          <FirstComponent compact />
        </section>
      </div>
    </main>
  );
}
