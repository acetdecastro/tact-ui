import { ArrowUpRightIcon, LineChart } from "@tact-ui/react";
import { currentMonth, displayDate, invoices, pesos, series } from "../ledger/data";
import { createWorkspace, summarizeProjects } from "../relay/model";
import { RelayMark } from "../relay/RelayMark";
import { Preview as BookPreview } from "../folio/Preview";
import { ProjectSample } from "./ProjectSample";
import { GuideLink } from "./GuideLink";
import { examples, slug } from "./routes";
import styles from "./examples.module.css";

// Resolve the sample records on the server. The previews have no connection
// to the reader's local history or the active demo workspace.
function PaymentsSample() {
  const points = series(invoices, currentMonth);
  const total = points.reduce((sum, point) => sum + point.amount, 0);
  return (
    <div className={styles.payments}>
      <p>Payments received · 6 months</p>
      <strong>{pesos(total)}</strong>
      <LineChart
        label="Monthly payments"
        points={points.map(({ month, amount }) => ({
          label: displayDate(month, "short"),
          value: amount,
          formatted: pesos(amount),
        }))}
      />
    </div>
  );
}

function LaunchSample() {
  const workspace = createWorkspace({ name: "Alex Reyes", workspace: "Forma Studio" });
  const launch = summarizeProjects(workspace).projects.get("launch");
  if (!launch?.next) return null;
  return (
    <ProjectSample
      title={launch.project.name}
      task={launch.next.title}
      members={launch.contributors}
      done={launch.counts.done}
      total={launch.counts.total}
    />
  );
}

const previews = {
  Folio: {
    sample: (
      <div className={styles.reading}>
        <BookPreview showTotal />
      </div>
    ),
    guides: ["Progress", "DateField", "Dialog"],
  },
  Ledger: { sample: <PaymentsSample />, guides: ["LineChart", "DataTable", "FilterBar"] },
  Relay: { sample: <LaunchSample />, guides: ["AvatarGroup", "Checkbox", "Sidebar"] },
};

export function Examples({ showGuides = false }: { showGuides?: boolean }) {
  const Title = showGuides ? "h2" : "h3";
  return (
    <div className={styles.examples}>
      {Object.entries(previews).map(([brand, { sample, guides }]) => (
        <section key={brand} aria-label={brand} className={styles.product}>
          {sample}
          <div className={styles.caption}>
            <Title className={styles.brand}>
              {brand === "Relay" ? (
                <RelayMark />
              ) : (
                <svg aria-hidden="true" viewBox="0 0 48 34" fill="currentColor">
                  {brand === "Folio" ? (
                    <path d="M1 30 10 6Q14 2 28 7L19 30Q11 25 1 30M21 30 30 7Q34 5 47 4L39 27Q34 31 21 30" />
                  ) : (
                    <path d="M4 26 18 1H38L24 26ZM10 33 13 29H26L37 9H44L31 33Z" />
                  )}
                </svg>
              )}
              {brand}
            </Title>
            {examples
              .filter(([, product]) => product === brand)
              .map(([route, , type]) => (
                <GuideLink key={route} href={`/examples/${route}`} aria-label={`${brand} · ${type}`}>
                  {type} <ArrowUpRightIcon size={16} />
                </GuideLink>
              ))}
            {showGuides && (
              <div className={styles.guides}>
                <p>Component guides</p>
                {guides.map((name) => (
                  <GuideLink key={name} href={`/components/${slug(name)}`}>
                    {name}
                  </GuideLink>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
