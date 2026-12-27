import { FailureSimulator } from "../../../components/FailureSimulator";
import { ExampleLink as Link } from "../../../components/ExampleLoading";
import { ArrowRightIcon, ArrowUpRightIcon, Button, Popover, Stack, Text } from "@tact-ui/react";
import { Brand } from "../../../folio/Brand";
import { Preview } from "../../../folio/Preview";
import "../../../folio/folio.css";
export const metadata = { title: "Folio · A little reading. Every day." };
function TryFolio() {
  return (
    <Button
      render={<Link role="link" href="/examples/reader" />}
      nativeButton={false}
      size="lg"
      className="folio-try"
    >
      Try Folio <ArrowRightIcon size={24} />
    </Button>
  );
}
export default function Page() {
  return (
    <div className="marketing">
      <header>
        <Brand />
        <nav aria-label="Folio">
          <Popover title="How it works" trigger={<Button variant="ghost">How it works</Button>}>
            <Stack>
              <Text as="p">Start with a daily goal of 30 minutes or choose your own in Settings.</Text>
              <Text as="p">
                Log a book and your reading time to move the ribbon. Drag the ribbon on the preview to
                try it.
              </Text>
              <Text as="p">Open History to review or remove a session.</Text>
              <TryFolio />
              <FailureSimulator product="folio" />
            </Stack>
          </Popover>
          <Button
            variant="secondary"
            nativeButton={false}
            render={<Link role="link" href="/examples/reader" />}
          >
            Open app <ArrowUpRightIcon />
          </Button>
        </nav>
      </header>
      <main id="main">
        <h1>
          A little reading.
          <br />
          Every day.
        </h1>
        <p>Set a daily goal and keep track of the time you spend reading.</p>
        <TryFolio />
        <Preview />
      </main>
    </div>
  );
}
