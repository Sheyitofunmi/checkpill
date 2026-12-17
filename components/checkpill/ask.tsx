"use client";

import { useEffect } from "react";

import { en } from "@/lib/i18n/en";

/*
  Ask CheckPill: the open agentic web assistant.
  The runtime in public/runtime fills the data-ns-slot elements and writes the status line itself.
  It runs in the visitor's browser with the visitor's own AI key. If it fails to load, the status line says so
  and the checker above keeps working.
*/
export function Ask() {
  useEffect(() => {
    // public/site.js boots the runtime. It is a static file, so the bundler must leave this import alone.
    const siteScript = "/site.js";
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ siteScript).catch(() => {
      const status = document.getElementById("assistant-status");
      if (status) status.textContent = en.ask.failed;
    });
  }, []);

  return (
    <section
      id="assistant"
      aria-labelledby="assistant-heading"
      className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4"
    >
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="size-2.5 rounded-full border-2 border-primary bg-accent" />
        <h2 id="assistant-heading" className="font-heading text-xl font-extrabold tracking-tight">
          {en.ask.title}
        </h2>
      </div>
      <p className="text-sm text-muted-foreground">{en.ask.body}</p>
      <p className="rounded-lg bg-review-alt px-3 py-2 text-xs text-muted-foreground">{en.ask.privacy}</p>
      <p id="assistant-status" role="status" className="text-xs text-muted-foreground">
        {en.ask.loading}
      </p>
      <div id="agent-app" className="mt-1">
        <div data-ns-slot="header" />
        <div className="mt-3 flex flex-col gap-3">
          <div data-ns-slot="chat" />
          <div data-ns-slot="agents" />
        </div>
        <div data-ns-slot="settings" />
      </div>
    </section>
  );
}
