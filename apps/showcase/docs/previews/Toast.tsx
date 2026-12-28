"use client";
import { Button, Inline, Stack, ToastProvider } from "@tact-ui/react";
import { useState } from "react";

export function ToastExample() {
  const [details, setDetails] = useState(false);
  return (
    <ToastProvider countdown timeout={5000}>
      {(toast) => {
        function showSync() {
          setDetails(false);
          toast.add({
            id: "sync",
            tone: "success",
            title: "Library synced",
            actionProps: {
              children: "Details",
              onClick: () => {
                toast.close("sync");
                setDetails(true);
              },
            },
          });
        }

        function showStack() {
          // Start this preview in order even if the sync message is already visible.
          toast.close();
          toast.add({
            id: "import",
            tone: "warning",
            title: "Reading list imported",
            description:
              "One book is still downloading. Keep this tab open to finish saving it offline.",
          });
          toast.add({
            id: "bookmark",
            tone: "information",
            title: "Bookmark saved",
            description: "The Creative Act · Page 84",
          });
          showSync();
        }

        return (
          <Stack gap="sm">
            <Inline gap="sm">
              <Button onClick={showSync}>Preview notification</Button>
              <Button variant="secondary" onClick={showStack}>
                Preview stack
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setDetails(false);
                  toast.add({ id: "sync", tone: "error", title: "Sync failed. Retrying soon." });
                }}
              >
                Preview failed sync
              </Button>
            </Inline>
            {details && <output>Synced 3 books and 12 reading sessions.</output>}
          </Stack>
        );
      }}
    </ToastProvider>
  );
}
