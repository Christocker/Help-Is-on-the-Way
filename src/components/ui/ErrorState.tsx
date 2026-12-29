"use client";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";

/** Shown by error.tsx files when a page fails to load. */
export function ErrorState({ reset }: { reset: () => void }) {
  return (
    <EmptyState icon="warning" title="This page didn't load" action={<Button onClick={reset}>Try again</Button>}>
      Something went wrong on our side. Your information is safe.
    </EmptyState>
  );
}
