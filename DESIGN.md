# tact-ui design guide

Quiet interfaces. Tangible interactions. One clear purpose.

Use this guide when making a design decision. The [handoff](tact-ui-handoff-v2.md) sets the product requirements. The four [reference images](references/) set the visual baseline. [Current browser captures](docs/screenshots/) show the actual implementation.

## Composition

Start by naming the one question the screen should answer. Put the answer first, then the supporting detail and the next action. Check the result in grayscale. If hierarchy disappears, revisit the type, spacing and alignment.

- **Marketing** uses one two-line promise, a brief benefit, one primary route into the product and a working preview. In Folio the book itself is a range control. Its value appears on focus or hover.
- **Consumer utilities** keep a metric, its context and the action together. In the reader, progress takes the form of a moving bookmark. Recent sessions share a baseline, a dividing line and a right-aligned duration. At phone widths the timestamp moves below the author.
- **Financial interfaces** lead with the same unboxed metrics across views. Match navigation, status words and row actions. Use a fixed reference date, integer centavos and tabular figures. Sorting and filtering operate on the full collection before pagination. Keep dates and actions available in narrow layouts.
- **Project management** connects a daily queue to the work behind each total. In Relay, a task changes its project’s progress and the Overview counts together. A segmented bar shows individual tasks up to sixteen steps. Larger projects use a continuous bar. Pair both with the completed and total counts.
- **Documentation** puts a working example before implementation details. On the introduction, the shortcut keys open search. Elsewhere a quiet side index and labeled controls keep the content central.

Give depth a physical reason. A book sits on its shadow. A dialog sits above a scrim that softly blurs the page behind it. Use `blur.backdrop` (2px at the default size) with the existing fade. Skip the blur for reduced transparency and forced colors. A row needs neither shadow nor blur. Limit each view to one tactile focus. Use genuine product content, selection and status for color. Keep illustration, domain data and logos in the application.

Use the [product presets](http://localhost:3000/docs/product-themes) sparingly in the showcase. Folio borrows its serif face for the reading date and its warm ink for the bookmark hint. Ledger uses pine for money received. Relay uses indigo for work in progress and switches to success green on completion. Rezly pairs its teal totals with a folded place card when the waitlist is empty. Keep the controls and body text consistent across examples. Always pair a color change with a count, label or other visible signal.

On a phone, keep the primary action and search close to the records. Give filters a labeled sheet and put less frequent commands in a named menu. After dismissal, return focus to the opener or a stable control such as search if the opener disappeared. Make an unusual gesture discoverable before first use and support an equivalent keyboard or accessibility action.

## Foundations

Edit [tokens.json](packages/tokens/tokens.json) and run `npm run tokens`. The [token guide](packages/tokens/README.md) describes the DTCG subset, aliases, units and output policy. The same inputs produce CSS variables, an optional Tailwind theme, typed ESM, resolved JSON and a SwiftUI adapter.

1. **Primitives** describe quantities and palette entries. A unit of spacing is four logical points at the reference size.
2. **Semantic roles** express the reason for a value. For example use `--tact-color-text-secondary` on a metric label and `--tact-color-border-control` around a text field. Use subtle separators only where the boundary is optional.
3. **Component aliases** are warranted when two uses of the same value must evolve independently. Avoid an alias for every declaration. Keep physical materials, responsive composition and optical adjustments local to their product.

The default canvas is white with near-black ink. Under system dark mode, separate raised surfaces with tone and contrast. Check hairlines, selected states, focus and artwork in both modes. Product themes override semantic pairs at the scope boundary. Changes to a primitive in browser CSS do not recompute generated aliases.

Use `data-tact-theme` for light, dark or system. Set `data-tact-density` separately. Comfortable controls start at 44 logical units. Compact controls start at 36, and row padding contracts from 16 to 8. Coarse pointers retain larger interaction areas. Compact rows can belong to a spacious page.

## Type and geometry

Use locally served [Sunghyun Sans Std](https://cho.sh/mini/sans) in the showcase. Its four bundled faces map to Regular (400), Medium (500), SemiBold (600) and Bold (700). Library users choose the font through `--tact-font-sans`. Avoid synthesized weights. Use rem units for web typography.

| Role | Reference size | Weight |
| --- | --- | --- |
| Caption and metadata | 12 | 400 |
| Label | 14 | 500 |
| Body | 16 | 400 |
| Button | 16 | 500 |
| Section | 20 | 600 |
| Title | 28 | 500 |
| Metric | 40–48 | 500 |
| Display | 48–64 | 500 |

For prominent display text start near −0.04em tracking and 1.05 line height. The Folio promise and daily total scale beyond the base display role at desktop sizes. Use Medium for the Folio headline to preserve the open counters and space between adjacent letters. Keep body tracking close to natural. Test real long names, multi-line labels, dates and money before settling on a width.

### Corners

Round is the default. Choose one preset per product or section with `data-tact-corners`, React `TactProvider` or SwiftUI `.tactCorners`. Appearance and density are independent. Values below are logical units at reference size.

| Radius role | Sharp | Crisp | Round | Soft | Use |
| --- | ---: | ---: | ---: | ---: | --- |
| detail | 1 | 2 | 4 | 6 | Checkbox |
| item | 2 | 4 | 8 | 12 | Menu option, tooltip, small button |
| control | 4 | 6 | 12 | 16 | Field, default button, navigation selection |
| surface | 6 | 8 | 16 | 20 | Card, menu, popover, toast, large button |
| overlay | 8 | 12 | 24 | 28 | Dialog, drawer, command palette |
| display | 12 | 16 | 32 | 36 | Large product preview |

Use semantic variables such as `--tact-radius-control`. The original size tokens remain available. Button and IconButton share rounded rectangles across variants. Preserve hit targets when changing corners. For nested shapes, aim for an inner radius close to the outer radius minus the inset when the edges run together. Keep generous spacing around independent controls. Preserve circular avatars, calendar days, indicators, switch tracks, segmented controls and scrollbar thumbs across presets. Product artwork retains its own geometry.

The primary capsules in the reference images have been retired. Give primary and destructive actions a fine edge, a top light derived from their fill and a small contact shadow. In dark mode shade the lower inside edge of the light fill. Secondary actions use a raised surface and a control border. Keep ghost actions flat. Remove the contact shadow on press, while busy and when disabled. Preserve the focus outline, skip scaling with reduced motion and let forced colors replace surface effects.

## Scrollbars

Keep scrolling native. Add [`tact-scrollbar`](http://localhost:3000/docs/layout-patterns#scrollbars) to each scrolling element. On hover-capable devices, reveal the scrollbar on hover or scroll and let nested regions respond independently. Leave 8px between content and the track where space permits. Provide other cues for overflow, such as the next item peeking into a list. The subtle thumb alone may be hard to see.

On browsers that expose scrollbar parts, keep a fully rounded 7px thumb inside an 11px grab area on both axes. Use transparent 2px borders and a transparent track. Back the opted-in viewport scrollbar with `--tact-color-canvas` so WebKit cannot expose its gray canvas. Leave nested scrollbars transparent. Use the theme foreground at 24% opacity, mixing in 9% black on direct hover and 16% during a drag. Fade visibility and color over 180 ms with ease-in-out. Preserve geometry, including during a drag outside the region. Skip transitions for reduced motion. Leave touch and forced colors to the system.

Opt in to page styling in the app layout with `tact-scrollbar` on `html` and [`scrollbarRef`](packages/react/src/lib/scrollbar.ts) on the document element. Keep the desktop vertical page thumb visible at rest. Reveal the horizontal page thumb while scrolling sideways or within 32px of the bottom edge. Nested and horizontal page thumbs fade after 400 ms without scrolling when the pointer is away. Keep them visible during a drag.

## Components and behavior

Use an outlined [Card](http://localhost:3000/components/card) to group one subject with its details and actions. Relay uses one for the featured task on Overview and one for the project summary on Project detail. Keep totals, queues and tables outside the outline so people can compare them. Put a real heading inside CardTitle. Only the links and controls receive focus. Use the surface, subtle border and large radius tokens without a shadow or hover lift.

Use [Avatar](http://localhost:3000/components/avatar) to identify someone. Give it a name and let the initials occupy the same space as a photo. When a visible name already identifies the person, hide the avatar from assistive technology.

Pair [Progress](http://localhost:3000/components/progress) with a visible count and an accessible name. Use steps for a small number of tasks, a continuous track for longer lists and a striped track for an unknown value. A product can supply its own artwork, as Folio does with the bookmark. Keep controls outside the progress bar.

Use [Collapsible](http://localhost:3000/components/collapsible) for optional details that expand in place. Keep the trigger available while the panel closes. A [Popover](http://localhost:3000/components/popover) lets someone check a summary or change a setting beside the trigger. Keep the page usable and the panel short. Use a dialog for decisions that need the person’s full attention.

Use [Accordion](http://localhost:3000/components/accordion) for related sections with distinct headings. Let readers open several steps when they need to compare them. Keep draft fields mounted and set the trigger heading level to match the page outline.

Use [Kbd](http://localhost:3000/components/kbd) for a keyboard hint. Group the keys for one shortcut with KbdGroup. Keep the action available by touch and explain symbolic keys in text for assistive technology. The large working search keys on the introduction are product artwork and retain their own keycap geometry.

Prefer native elements for content, tables, links and simple inputs. Base UI manages composite interactions. Supply a real name, preserve the ref and compose triggers using `render`. Use the primary action once per task. Keep secondary controls quiet. Loading retains the action name and prevents duplicate activation. Keep unavailable, empty and filtered-out states distinct. Explain a recovery action when one is available. Use undo for reversible changes.

Use [ActionBar](http://localhost:3000/components/action-bar) for actions on selected records. Keep the count and clear control visible. Select all applies to the displayed rows. Separate selection from actions such as completing a task, and offer one Undo per batch.

Use a persistent Notice for a recovery action that needs to stay on screen. Reserve a Toast for a brief confirmation. An optional shortcut such as Undo may appear in the Toast when it remains available elsewhere after dismissal. Relay keeps Undo last change in the account menu. Keep the status region mounted and move focus to a useful control if an action removes its own trigger.

Write the outcome in the message so it is clear without color. Use the same tone as Status to reinforce success, information, warning or error. Keep routine feedback polite. Reserve a Notice with `role="alert"` for a message that needs immediate attention.

Keep the newest Toast anchored at the bottom edge of the content area, including while a dialog locks scrolling. Show a sliver of each earlier message behind it. On hover or keyboard focus, pause the timers and expand upward with an 8px gap. Keep the stack open as the pointer crosses the gaps. Use **Preview stack** in the [Toast guide](http://localhost:3000/components/toast) to try it.

Use SegmentedControl for one choice and Tabs when each choice reveals a panel. Provide a group name and arrow-key navigation. Offer Autocomplete for free entry and Combobox for a fixed list. For records, give each option a stable value and a searchable label. Add a description when two labels are alike. Label every field and preserve a typed value after an error.

Use DateField to enter a single day and Calendar to keep the month in view. Store dates as YYYY-MM-DD strings. Keep date limits inclusive, show the reason for invalid input and offer Clear date only for optional fields.

Use Drawer for navigation or contextual detail on narrow screens. Include a visible close control. For an irreversible reset, use AlertDialog, name the outcome and focus Cancel first. Follow the same backdrop and exit rules as Dialog.

Use the [Kubai adapter](packages/react/src/icons.tsx) with [the supplied mapping](references/KUBAI-ICONS.md). Line uses currentColor, 20 units and stroke 1.75 by default. Use 16 for dense actions and 24 for prominent navigation. Reserve 32, 48 and 64 for deliberate emphasis. Use two-tone sparingly and a layered mark for an empty state or introduction. Never depend on color alone. Hide decorative glyphs, label icon buttons and title meaningful standalone images.

Use neutral duotone for the current destination. Use semantic duotone for feedback and destructive confirmations. Keep repeated table actions static. The plus and download icons can respond to the whole primary action. Motion on hover or focus signals availability. Confirm success only after the action completes.

Controls respond in 120 ms, selection in 180 ms and larger moves in 280 ms. Allow up to 500 ms for the ribbon. Keep repeated controls still. To opt in, give the control `data-kubai-trigger` and the glyph `motion`. Under reduced motion, update the end state immediately. Keep progress and feedback available without movement.

Dialogs open in 180 ms with the panel at full opacity. On dismissal, fade the panel and backdrop together over 120 ms. Keep the content in place until the fade finishes so the dialog never collapses during its exit.

Keep stateful actions in place. Use the [Save book pattern](http://localhost:3000/docs/getting-started#stateful-action) to reserve both labels, switch the text and fill together, draw the checkmark in 180 ms and return the original icon in 120 ms. Keep the selected state readable under the pointer. Use `aria-pressed` for a persistent toggle. For a temporary confirmation, show the check only after success and announce the result in a status region.

## Review before shipping

- [ ] A first glance reveals the purpose and the main action. Look for competing chrome, stacked cards, idle motion or unexplained decoration.
- [ ] Compare Folio and Ledger with the four reference PNGs. Check Relay against the same type, spacing and motion rules. Examine line length, hierarchy, optical alignment, stroke weight, separators, shadows, density and numerical alignment.
- [ ] Review light and dark at 320, 390, 768, 1024 and 1440 CSS pixels. Check touch and browser zoom at 200%. Test long and empty content.
- [ ] Check normal text at 4.5 to 1 and large text and necessary control boundaries at 3 to 1. Prefer 44px touch targets. Keep focus visible without clipping.
- [ ] Test Tab, Shift+Tab, arrows, Escape, focus return, names, announcements, dialog containment and errors. Check disabled, loading, selected, pressed and hover behavior.
- [ ] Verify charts with textual equivalents and verify totals against the dataset. Verify the reading goal after adding, removing and undoing a session.
- [ ] Run the [verification commands](README.md#verification). Inspect actual captures after updates. Test supported browsers and assistive technologies before making a conformance claim.
