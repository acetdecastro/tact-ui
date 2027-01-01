import { Heading, Metric, Stack, Status, Text } from "@tact-ui/react";
import { tokens } from "@tact-ui/tokens";
import Link from "next/link";
import { TailwindPreview } from "./TailwindPreview";
import { bridgeCSS, nativeCSS, profileCode, variableClasses } from "./tailwind";
import { Customizer } from "./Customizer";
import { ProductThemes } from "./ProductThemes";
import { IconDirectory, TokenDirectory } from "./Directory";
import { FirstComponent } from "./First";
import { Install } from "./Install";
import { Icons, Motion, ScrollbarSample } from "./Playgrounds";
import { Code } from "./Code";
import { documentScrollbarCode, installCode, layoutCode, scrollRegionCode } from "./snippets";

function Scale({ prefix }: { prefix: string }) {
  return (
    <div className="sample-scale">
      {Object.entries(tokens.light)
        .filter(([key]) => key.startsWith(`${prefix}.`))
        .map(([key, value]) => {
          const role = key.slice(prefix.length + 1);
          const css = `var(--tact-${prefix}-${role})`;
          return (
            <div key={key}>
              <span>{role}</span>
              {prefix === "type" ? (
                <span
                  style={{ fontSize: css, letterSpacing: Number(value) >= 28 ? "-.04em" : undefined }}
                >
                  Ag
                </span>
              ) : prefix === "weight" ? (
                <span style={{ fontWeight: css, fontSize: "var(--tact-type-section)" }}>Reading 24</span>
              ) : prefix === "shadow" ? (
                <span className="sample-block" style={{ boxShadow: css }} />
              ) : prefix === "radius" ? (
                <span className="sample-block" style={{ borderRadius: css }} />
              ) : prefix === "space" ? (
                <span className="sample-bar" style={{ width: css }} />
              ) : (
                <span className="sample-duration" style={{ width: `${Number(value) / 5}%` }} />
              )}
              <code>
                {prefix === "shadow"
                  ? `--tact-shadow-${role}`
                  : prefix === "duration"
                    ? `${value} ms`
                    : prefix === "weight"
                      ? String(value)
                      : `${value} px`}
              </code>
            </div>
          );
        })}
    </div>
  );
}

function Colors() {
  return (
    <div className="guide-swatches">
      {Object.entries(tokens.light)
        .filter(([key]) => key.startsWith("color."))
        .map(([key, color]) => {
          const dark = tokens.dark[key as keyof typeof tokens.dark];
          return (
            <div key={key}>
              <code>{key}</code>
              <span>
                <i style={{ background: String(color) }} />
                {String(color)}
              </span>
              <span>
                <i style={{ background: String(dark) }} />
                {String(dark)}
              </span>
            </div>
          );
        })}
    </div>
  );
}

const pages: Record<string, [string, React.ReactNode]> = {
  "Getting started": [
    "Install tact-ui in your app or run the showcase to explore components and patterns.",
    <>
      <p>
        For an existing React or SwiftUI project, follow the{" "}
        <Link href="/docs/installation">GitHub installation guide</Link>. The installer can also add the
        agent skill and offline examples.
      </p>
      <h2>Run this workspace</h2>
      <p>Use Node 24 and npm 11. Run these commands in the project root.</p>
      <Code language="bash">{"npm ci\nnpm run dev"}</Code>
      <p>Open the local site at port 3000.</p>
      <h2 id="stateful-action" tabIndex={-1} className="scroll-mt-24">
        Try a stateful action
      </h2>
      <FirstComponent />
      <p>
        Use <code>alternate</code> to reserve space for both labels. The button keeps its name while{" "}
        <code>aria-pressed</code> tells assistive technology whether the book is saved. A second press
        removes it.
      </p>
      <h2>Explore by task</h2>
      <p>
        Track a reading goal in <Link href="/examples/reader">Folio</Link>, filter invoices in{" "}
        <Link href="/examples/invoices">Ledger</Link> or finish a project in{" "}
        <Link href="/examples/relay">Relay</Link>. Find the underlying controls in the{" "}
        <Link href="/components">component gallery</Link>.
      </p>
    </>,
  ],
  Installation: [
    "Run one command from your project root with Node 24, npm 11 and Git. The installer comes directly from GitHub.",
    <>
      <p>
        Choose your platform below. Omit <code>--skill</code> for the library alone or add{" "}
        <code>--dry-run</code> to preview changes. Keep the GitHub path and tag. The npm name{" "}
        <code>tact-ui</code> belongs to another project.
      </p>
      <Install />
      <h2>Reference files</h2>
      <p>
        The <a href="/llms.txt">plain-text index</a> lists every component guide. The{" "}
        <a href="/tact-ui.json">JSON reference</a> includes props, runnable examples, tokens, icons and
        design rules.
      </p>
      <h2>First React screen</h2>
      <Code>{installCode}</Code>
      <h2>Next.js App Router</h2>
      <p>
        Move the stylesheet imports into <code>app/layout.tsx</code>. Keep the metric on the server and
        pass event handlers from a client component.
      </p>
      <Code>{layoutCode}</Code>
      <p>
        To use Sunghyun Sans throughout the page, set{" "}
        <code>html &#123; font-family: var(--tact-font-sans); &#125;</code> in your app CSS. To keep your
        own typeface, skip <code>fonts.css</code> and override <code>--tact-font-sans</code>.
      </p>
      <h2>First SwiftUI action</h2>
      <p>
        After linking <code>TactUI</code>, apply its button style to a native SwiftUI button.
      </p>
      <Code language="swift">{`import SwiftUI
import TactUI

struct ReadingAction: View {
    let save: () -> Void

    var body: some View {
        Button("Log reading", action: save)
            .buttonStyle(TactButtonStyle())
    }
}`}</Code>
      <h2>Using Tailwind</h2>
      <p>
        Keep your existing Tailwind v4 setup. Import the component stylesheet once. See{" "}
        <Link href="/docs/tailwind-css">Tailwind CSS</Link> for import order, local overrides and
        optional token utilities.
      </p>
      <h2>Local archives</h2>
      <p>
        For ZIP installation, offline use or upgrades, see the{" "}
        <a href="https://github.com/acetdecastro/tact-ui/blob/main/docs/distribution.md">
          distribution guide
        </a>
        .
      </p>
    </>,
  ],
  "Tailwind CSS": [
    "Keep your Tailwind v4 utilities. Use them to arrange components, adjust one instance or follow a shared tact-ui theme.",
    <>
      <h2>Start with your app stylesheet</h2>
      <p>
        After <Link href="/docs/installation">installing tact-ui</Link>, add the second import to the
        global CSS file your app already loads. If you imported the same component stylesheet in your
        layout, remove that duplicate. The package includes its CSS variables and compiled styles.
        Tailwind only needs to scan your own code.
      </p>
      <Code language="css" label="Copy standard imports">
        {nativeCSS}
      </Code>
      <h2>Compare card styles</h2>
      <p>
        Pass utilities through <code>className</code> to change one Card. Switch from Round to Sharp. The default card and the token example follow the preset. The middle
        card keeps Tailwind’s <code>rounded-lg</code>. Both custom cards use 24px of padding at the
        default scale. Select a tab below to copy the corresponding card.
      </p>
      <TailwindPreview />
      <p>
        The Tokens example requires the optional import below. The other two work with the standard
        imports. Preview settings apply only to these cards. Set <code>data-tact-theme</code> and{" "}
        <code>data-tact-corners</code> on a parent to reproduce them in your app.
      </p>
      <h2>Use design tokens</h2>
      <p>
        For named utilities, use this complete import block in place of the first one. The last file maps
        tact-ui variables to Tailwind v4 utilities.
      </p>
      <Code language="css" label="Copy token imports">
        {bridgeCSS}
      </Code>
      <ul>
        <li>
          <code>rounded-tact-surface</code> follows the corner preset for cards.
        </li>
        <li>
          <code>bg-tact-surface-subtle</code> follows the nearest light or dark theme.
        </li>
        <li>
          <code>p-tact-6</code> uses the spacing scale. Compact density does not shrink a fixed spacing
          token.
        </li>
      </ul>
      <p>
        The bridge also defines aliases such as <code>primary</code>, <code>muted</code> and{" "}
        <code>ring</code>. If your app already defines them, keep the standard imports and reference
        variables directly. This class list gives the same result as the Tokens card.
      </p>
      <Code label="Copy variable classes">{variableClasses}</Code>
      <p>
        For a brand color, set the primary background and foreground together in the{" "}
        <Link href="/docs/theming#customizer">theme customizer</Link>. Check contrast at rest and on
        hover. A background utility alone can leave the button’s sheen visible.
      </p>
      <h2>Compose a responsive form</h2>
      <p>
        The form stacks on phones. At the <code>sm</code> breakpoint the Save button sits beside the
        field and takes only the width it needs. Connect the form to your own save handler.
      </p>
      <Code label="Copy responsive form">{profileCode}</Code>
      <h2>When a utility has no effect</h2>
      <ul>
        <li>
          Check which element receives <code>className</code>. On Card it styles the outer container. For
          a title, put the utility on CardTitle.
        </li>
        <li>
          Check the CSS layers. Tailwind utilities override tact-ui component defaults in the components
          layer. Unlayered app rules and inline styles can take priority. Reordering class names in JSX
          does not change the cascade.
        </li>
        <li>
          Keep class names complete in your source so Tailwind can find them. Check the optional import
          if only token utilities are missing.
        </li>
        <li>
          The bridge does not configure <code>dark:</code>. For a section with its own appearance, use
          semantic color utilities or match your app’s dark selector to the theme.
        </li>
      </ul>
    </>,
  ],
  "Design philosophy": [
    "Lead with one useful answer. Give the next action room to breathe.",
    <>
      <h2>Show the reading order</h2>
      <p>
        In Folio the total comes first, the goal sits directly underneath and the ribbon shows how much
        is left. A single dark action anchors the group.
      </p>
      <h2>Give depth a job</h2>
      <p>
        A contact shadow puts the book on the page. A raised menu sits above data. Flat rows and
        hairlines keep the surrounding list easy to scan.
      </p>
      <h2>Let data provide structure</h2>
      <p>
        Align amounts on the right using tabular numerals. Keep the label close to its value. A short
        status word carries the meaning if the color disappears.
      </p>
      <div className="guide-preview">
        <Stack>
          <Metric label="Outstanding" value="₱84,500.00" />
          <Status tone="warning">Payment pending</Status>
        </Stack>
      </div>
    </>,
  ],
  "Design tokens": [
    "Shared values begin in packages/tokens/tokens.json. The same definitions drive web styles and SwiftUI.",
    <>
      <h2>Follow a role</h2>
      <p>
        The primitive palette gives ink its value. The semantic role <code>color.text.primary</code>{" "}
        points to ink in light mode and frost in dark mode. A heading reads that role.
      </p>
      <Code language="css">{`.article {
  color: var(--tact-color-text-primary);
  background: var(--tact-color-canvas);
  padding: var(--tact-space-6);
}`}</Code>
      <p>
        Read the resolved values from JavaScript when CSS cannot draw the result. Use the explicit
        appearance of the surface you are painting.
      </p>
      <Code>
        {'import { tokens } from "@tact-ui/tokens";\nconst ink = tokens.dark["color.text.primary"];'}
      </Code>
      <h2>Change a value</h2>
      <p>
        Edit the typed JSON, regenerate the adapters and inspect both appearances. The drift check
        compares every generated file byte for byte.
      </p>
      <Code language="bash">{"npm run tokens\nnpm run tokens:check\nnpm test"}</Code>
      <p>
        Start with <Link href="/docs/colors">colors</Link>, <Link href="/docs/typography">type</Link> and{" "}
        <Link href="/docs/spacing">spacing</Link>.
      </p>
      <TokenDirectory />
    </>,
  ],
  Colors: [
    "Each semantic role resolves to a light value on the left and a dark value on the right.",
    <>
      <Colors />
      <h2>Reading contrast</h2>
      <p>
        Use primary text for the task and secondary text for its context. Reserve subtle borders for
        decorative separation. Choose the stronger control border for inputs.
      </p>
      <p>
        Scrollbar swatches show each thumb over its theme canvas. In CSS the thumb blends with
        the surface behind it. The default colors have less than 3:1 contrast on the canvas. Try
        the <Link href="/docs/layout-patterns#scrollbars">higher contrast example</Link> if the
        thumb is an important cue.
      </p>
    </>,
  ],
  Typography: [
    "Sunghyun Sans gives headings, labels and numbers the same rounded letterforms.",
    <>
      <h2>Choosing a weight</h2>
      <p>
        Use Regular for body copy, Medium for labels and metrics, and SemiBold for section headings.
        Reserve Bold for short emphasis.
      </p>
      <Scale prefix="weight" />
      <h2>Type sizes</h2>
      <p>
        Start large headlines near −0.04em tracking. Check the actual words before tightening further.
      </p>
      <Scale prefix="type" />
      <Code>
        {
          '<Heading level={1} size="title">Invoices</Heading>\n<Text tone="secondary">Issued in January</Text>'
        }
      </Code>
    </>,
  ],
  Spacing: [
    "The scale starts at four logical units. Use a smaller step within a group and a larger one between groups.",
    <>
      <Scale prefix="space" />
      <p>
        For example, <code>--tact-space-6</code> resolves to 1.5rem. Use <code>Stack gap="lg"</code> for
        the same spacing between siblings.
      </p>
    </>,
  ],
  Radius: [
    "Choose corners by role. Larger surfaces have more room for a curve.",
    <>
      <div data-tact-corners="round"><Scale prefix="radius" /></div>
      <p>
        These values show Round, the default. Use <code>detail</code> for checkboxes,
        <code> item</code> for menu rows, <code>control</code> for fields and buttons,
        <code> surface</code> for cards and <code>overlay</code> for dialogs. Reserve
        <code> display</code> for large previews. Try Sharp, Crisp, Round and Soft in the{" "}
        <a href="/docs/theming#customizer">theme customizer</a>.
      </p>
    </>,
  ],
  Elevation: [
    "Use soft shadows where one surface floats above another.",
    <>
      <Scale prefix="shadow" />
      <p>
        Use medium elevation for menus and large elevation for dialogs. Keep the canvas and repeated data
        flat. The dark theme combines higher shadow opacity with a raised surface color.
      </p>
    </>,
  ],
  Motion: [
    "Motion shows the result of an action. The same state change works with motion reduced.",
    <>
      <Motion />
      <Scale prefix="duration" />
      <p>
        Move the marker and Folio’s ribbon together. The marker uses the transition duration. The ribbon
        takes the longer gesture duration. The web adapter resolves durations to zero when reduced motion
        is on.
      </p>
      <Code language="css">
        {".marker { transition: left var(--tact-duration-transition) var(--tact-ease-standard); }"}
      </Code>
    </>,
  ],
  Iconography: [
    "Kubai Icons come in three styles. The default is a static 20-unit line with a 1.75 stroke.",
    <>
      <Icons />
      <IconDirectory />
    </>,
  ],
  "Layout patterns": [
    "Compose a few reusable parts around the task. Let the content decide the width.",
    <>
      <h2>One daily goal</h2>
      <p>
        Center a single number and follow it with one action. On a small phone, move session times below
        the author to preserve the right edge for minutes.
      </p>
      <div className="guide-preview">
        <Stack gap="sm">
          <Heading level={3} size="display">
            24 min
          </Heading>
          <Text tone="secondary">of 30 min today</Text>
        </Stack>
      </div>
      <h2>Page header</h2>
      <p>
        Keep the heading on the left and the main action on the right. Move filters to a separate row as
        the width contracts.
      </p>
      <Code>{`<Inline style={{ justifyContent: "space-between" }}>
  <Heading level={1} size="title">Invoices</Heading>
  <Button onClick={createInvoice}>New invoice</Button>
</Inline>`}</Code>
      <h2>Group one task</h2>
      <p>
        In <Link href="/examples/relay">Relay</Link>, the featured task shares a{" "}
        <Link href="/components/card">Card</Link> with its project progress and completion button. The
        daily queue stays outside the outline so you can scan the other tasks.
      </p>
      <h2>Responsive tables</h2>
      <p>
        In <Link href="/examples/invoices">Ledger</Link> a single filtered list drives the table and the
        phone layout. Both show the customer, dates, amount and status. Sort first, then paginate. Reset
        the page on each filter change.
      </p>
      <h2 id="scrollbars" tabIndex={-1}>
        Scrollbars
      </h2>
      <p>
        Hover over the component links or scroll through the guides to reveal each thumb independently.
        Move the pointer away and tab through the links to see the thumb appear as the list scrolls.
      </p>
      <ScrollbarSample />
      <p>
        Sidebar, Drawer, Dialog and dropdowns already use these scrollbars. For your own layout, add{" "}
        <code>tact-scrollbar</code> to each scrolling element. Leave 8 px between the content and
        the track with <code>--tact-scrollbar-spacing</code>. For smooth hover and drag colors, use{" "}
        <code>scrollbarRef</code> on each region or once on the document. With CSS alone, direct
        hover and press colors change instantly.
      </p>
      <Code label="Copy nested scrollbar example">{scrollRegionCode}</Code>
      <p>
        Where the browser exposes scrollbar parts, the thumb stays 7 px thick inside an 11 px grab
        area. It uses the foreground color at 24% opacity and darkens on hover and press. To match
        the contrast switch above, add <code>data-contrast</code> to the outer nav and apply this rule.
      </p>
      <Code language="css" label="Copy higher contrast scrollbar colors">{`nav.tact-scrollbar[data-contrast] {
  --tact-color-scrollbar-thumb: var(--tact-color-text-muted);
  --tact-color-scrollbar-hover: color-mix(in srgb, var(--tact-color-scrollbar-thumb), black 9%);
  --tact-color-scrollbar-pressed: color-mix(in srgb, var(--tact-color-scrollbar-thumb), black 16%);
}`}</Code>
      <p>
        The page scrollbar is optional. Add <code>className="tact-scrollbar"</code> to{" "}
        <code>html</code> and mount <code>{"<DocumentScrollbar />"}</code> once inside the body.
        The viewport scrollbar uses <code>--tact-color-canvas</code> on the root, including in
        WebKit dark mode. Nested tracks stay transparent.
        The vertical desktop thumb stays visible at rest. Scroll sideways or move within 32 px of
        the bottom edge to reveal the horizontal thumb. Nested and horizontal page thumbs fade
        after 400 ms without scrolling when the pointer is away. Dragging keeps the thumb visible.
      </p>
      <Code label="Copy document scrollbar setup">{documentScrollbarCode}</Code>
      <p>
        Set <code>--tact-scrollbar-edge</code> on the root and <code>--tact-scrollbar-delay</code>
        on any scrolling region. The 180 ms fade follows <code>--tact-duration-scrollbar</code>.
        Reduced motion makes state changes immediate. Firefox uses a thin native scrollbar. Touch
        and forced colors keep system styling.
      </p>
    </>,
  ],
  Theming: [
    "Try one accent across Controls, Folio, Ledger and Relay. Changes in these samples stay local to the preview.",
    <>
      <Customizer />
      <Code>{`<section data-tact-theme="dark" data-tact-density="compact">
  <Metric label="Outstanding" value="₱84,500.00" />
</section>`}</Code>
      <p>
        Use light, dark or system for appearance and comfortable or compact for density. The showcase
        restores appearance and corners before paint. A consuming app owns its preference storage.
      </p>
      <p>
        See <Link href="/docs/tailwind-css">Tailwind CSS</Link> to compare fixed utilities with styles
        that follow the selected theme.
      </p>
      <h2>Product colors</h2>
      <p>
        For shared presets, start with <Link href="/docs/product-themes">Product themes</Link>.{" "}
        Set the primary action foreground and background together. The customizer checks the pair for
        each appearance and uses the lower contrast ratio between the resting and hovered button. Check
        focus, pressed and disabled states in your product too.
      </p>
    </>,
  ],
  "Product themes": [
    "Compare the same notification settings across products. Open the summary to check the accent, type and corners in a dialog.",
    <>
      <ProductThemes />
      <h2>Release a new preset</h2>
      <p>
        Add a versioned entry to <code>org.tact-ui.products</code> in the token source. Reference
        palette colors for both appearances. Select typography, corners, density and a motion scale.
        Run <code>npm run tokens</code> and review both platforms together.
      </p>
      <p>
        Keep shipped identifiers and their values stable. For an intentional redesign, add a new
        version such as <code>folio-v2</code>. Each app can then migrate on its own schedule.
      </p>
    </>,
  ],
  Accessibility: [
    "Check the complete task with a keyboard, a touch screen and assistive technology.",
    <>
      <h2>Keyboard and focus</h2>
      <ul>
        <li>Tab through the page in reading order. Every focused control needs a visible outline.</li>
        <li>
          Use arrow keys in menus and selects. Escape should close the top overlay and return focus to
          its trigger.
        </li>
        <li>
          Use a visible label for each field. Connect help and error text through{" "}
          <Link href="/components/field">Field</Link>.
        </li>
      </ul>
      <h2>Visual checks</h2>
      <p>
        Target WCAG 2.2 AA. Check 4.5 to 1 contrast for normal text and 3 to 1 for large text and
        necessary control outlines. Test zoom at 200%, reflow at 320 CSS pixels, both themes and reduced
        motion.
      </p>
      <h2>Meaning beyond color</h2>
      <p>
        Include status words, text equivalents for charts and action names on icon buttons. Decorative
        glyphs are hidden. Give an informative icon its own title only when the adjacent text leaves its
        meaning unstated.
      </p>
      <h2>Before release</h2>
      <p>
        Run the browser suite, then check the flows in your supported browsers and screen readers.
        Automated scans cover only part of the experience.
      </p>
    </>,
  ],
};
export function Article({ name }: { name: string }) {
  const [lead, body] = pages[name];
  return (
    <article className="guide-article">
      <h1 id="main" tabIndex={-1}>
        {name}
      </h1>
      <p className="guide-lead">{lead}</p>
      {body}
    </article>
  );
}
