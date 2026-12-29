"use client";

import { ErrorState } from "@/components/ui/ErrorState";

export default function Error({ retry }: { error: Error; retry: () => void }) {
  return <ErrorState reset={retry} />;
}
