"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface QueryNoticeProps {
  query: {
    isLoading: boolean;
    isFetching: boolean;
    currentData?: unknown;
    isError: boolean;
    error?: unknown;
    refetch: () => unknown;
  };
}

// Common loading/error feedback for RTK Query-backed pages.
export function QueryNotice({ query }: QueryNoticeProps) {
  if (query.isLoading || (query.isFetching && query.currentData === undefined)) {
    return (
      <div role="status" className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Loading data...
      </div>
    );
  }
  if (!query.isError) return null;
  const error = query.error;
  const message = error && typeof error === "object" && "message" in error && typeof error.message === "string"
    ? error.message : "Unable to load data.";
  return (
    <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-destructive/40 p-3 text-sm">
      <span className="text-destructive">{message}</span>
      <Button variant="outline" size="sm" onClick={() => query.refetch()}>Retry</Button>
    </div>
  );
}
