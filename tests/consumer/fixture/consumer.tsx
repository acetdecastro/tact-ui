import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
import { Button, Dialog, Metric, PlusIcon, Stack, scrollbarRef } from "@tact-ui/react";
import { createRoot } from "react-dom/client";

function Consumer() {
  return (["light", "dark"] as const).map((theme) => (
    <section
      key={theme}
      aria-label={theme}
      data-tact-theme={theme}
      data-tact-density={theme === "dark" ? "compact" : "comfortable"}
      style={{ background: "var(--tact-color-canvas)" }}
    >
      <Stack ref={scrollbarRef} className="tact-scrollbar" gap="lg" style={{ overflow: "auto" }}>
        <Metric label="Total revenue" value="₱126,000.00" />
        <Dialog
          title="New invoice"
          description="Prepare an invoice."
          trigger={
            <Button>
              <PlusIcon /> New invoice
            </Button>
          }
        >
          <Button>Save</Button>
        </Dialog>
      </Stack>
    </section>
  ));
}

const app = document.getElementById("app");
if (app) createRoot(app).render(<Consumer />);
