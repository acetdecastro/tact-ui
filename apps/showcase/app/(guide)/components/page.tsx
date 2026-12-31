import { Gallery } from "../../../docs/Gallery";
import { GuideLink } from "../../../docs/GuideLink";
import { ArrowRightIcon } from "@tact-ui/react";
import { groups, slug } from "../../../docs/routes";
export const metadata = { title: "Components" };
export default function Page() {
  return (
    <article className="guide-article">
      <h1 id="main" tabIndex={-1}>
        Components
      </h1>
      <p className="guide-lead">
        Explore the live examples, copy their source and check keyboard behavior.
      </p>
      <Gallery />
      <div className="guide-gallery">
        {Object.entries(groups).map(([group, items]) => (
          <section key={group}>
            <h2>{group}</h2>
            {items.map((name) => (
              <GuideLink key={name} href={`/components/${slug(name)}`}>
                {name}
                <ArrowRightIcon size={16} />
              </GuideLink>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
