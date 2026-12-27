import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon, Button, Dialog, Stack, Text } from "@tact-ui/react";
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
          <Dialog title="How it works" trigger={<Button variant="ghost">How it works</Button>}>
            <Stack gap="lg">
              <Text as="p">
                Set a daily goal in Settings. Start with 30 minutes, or choose a pace that suits you.
              </Text>
              <Text as="p">
                Log the book and the minutes you read. The ribbon moves with you. Drag it on the preview
                to see how far 24 minutes takes you.
              </Text>
              <Text as="p">Open History to revisit a session or remove one you logged by mistake.</Text>
              <TryFolio />
            </Stack>
          </Dialog>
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
