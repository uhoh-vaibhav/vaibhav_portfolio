"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { Callout } from "@/components/ui/callout";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "dark" | "light" | "auto";
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

type TurnstileWidgetProps = {
  siteKey?: string;
  resetSignal: number;
  onToken: (token: string) => void;
  onExpire: () => void;
  onError: () => void;
};

/**
 * Cloudflare Turnstile widget wrapper (spec 10, 12.1, NFR-06).
 * Degrades cleanly with an explicit note when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is unset,
 * and automatically resets on `resetSignal` increment because tokens are single-use.
 */
export function TurnstileWidget({
  siteKey,
  resetSignal,
  onToken,
  onExpire,
  onError,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const callbacksRef = useRef({ onToken, onExpire, onError });

  useEffect(() => {
    callbacksRef.current = { onToken, onExpire, onError };
  }, [onToken, onExpire, onError]);

  const [scriptLoaded, setScriptLoaded] = useState(
    () => typeof window !== "undefined" && Boolean(window.turnstile),
  );
  const [loadFailed, setLoadFailed] = useState(false);

  const renderWidget = useCallback(() => {
    if (!siteKey || !containerRef.current || !window.turnstile) return;
    if (widgetIdRef.current !== null) return;

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      theme: "dark",
      callback: (token) => callbacksRef.current.onToken(token),
      "expired-callback": () => callbacksRef.current.onExpire(),
      "error-callback": () => callbacksRef.current.onError(),
    });
  }, [siteKey]);

  useEffect(() => {
    if (scriptLoaded) renderWidget();
  }, [scriptLoaded, renderWidget]);

  useEffect(() => {
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
  }, [resetSignal]);

  if (!siteKey) {
    return (
      <Callout title="Verification not configured">
        Anti-spam verification is not yet configured in this environment. Please email directly
        using the fallback address listed beside this form.
      </Callout>
    );
  }

  return (
    <div>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setScriptLoaded(true)}
        onError={() => {
          setLoadFailed(true);
          callbacksRef.current.onError();
        }}
      />
      <div ref={containerRef} className="min-h-[65px]" />
      {loadFailed ? (
        <p className="mt-2 text-small text-danger">
          Verification widget could not load. Please disable content blockers for verification or
          use the direct email address instead.
        </p>
      ) : null}
    </div>
  );
}
