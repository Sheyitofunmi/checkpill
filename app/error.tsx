"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

function getDigest(error: unknown): string | undefined {
  if (error instanceof Error && "digest" in error && typeof error.digest === "string") {
    return error.digest;
  }
  return undefined;
}

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Replace with your error reporting service.
    console.error(error);
  }, [error]);

  const digest = getDigest(error);
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus to the heading, so screen readers read it first and keyboard users start here.
  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-page flex-1 flex-col items-start justify-center px-gutter py-section">
      <p className="font-mono text-sm text-destructive">Error</p>
      <h1 ref={heading} tabIndex={-1} className="mt-3 text-4xl font-semibold outline-none sm:text-5xl">
        Something went wrong
      </h1>
      <p className="mt-5 max-w-md text-lg text-muted-foreground">
        This page failed to load. Try again, or go back to the home page.
      </p>
      {digest ? (
        <p className="mt-3 font-mono text-xs text-muted-foreground">Reference: {digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
