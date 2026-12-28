"use client";
import { useEffect, useState } from "react";
import { Button, Skeleton, Stack, Text } from "@tact-ui/react";

export function SkeletonExample() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 1600);
    return () => window.clearTimeout(timer);
  }, [loading]);
  return (
    <Stack style={{ width: "11rem" }}>
      <div aria-busy={loading} aria-live="polite" style={{ minHeight: "3.5rem" }}>
        {loading ? (
          <Stack gap="sm">
            <Skeleton width="7rem" height="1rem" />
            <Skeleton shape="block" width="11rem" height="1.5rem" />
          </Stack>
        ) : (
          <Stack gap="sm">
            <Text size="label" tone="muted">
              Last opened
            </Text>
            <Text>The Creative Act</Text>
          </Stack>
        )}
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setLoading(!loading)}
        alternate={{ when: loading, content: "Show content" }}
      >
        Replay loading
      </Button>
    </Stack>
  );
}
