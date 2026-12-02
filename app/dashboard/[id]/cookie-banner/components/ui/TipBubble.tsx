"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Hover tip for the banner editor (2026-12-03).
 *
 * The old tips were `position: absolute` bubbles inside the control, so anything with
 * `overflow` around them cut them off: the accordions (overflow-hidden), the editor
 * column (a scroll box) and the page edge. This one is drawn on <body> at a fixed
 * position worked out from the control's place on screen, so nothing can clip it. It
 * flips below the control when there is no room above, and is kept inside the window.
 *
 * Usage: put it INSIDE the element that should react to hover (the old `group` element):
 *   <button className="group relative"> … <TipBubble align="left">Text</TipBubble></button>
 * It shows on hover and on keyboard focus of that element.
 */

type Props = {
  children: React.ReactNode;
  /** Where the tip sits relative to the control. "top" flips to below when cramped. */
  side?: "top" | "right";
  /** For side="top": which edge of the control the tip lines up with. */
  align?: "left" | "right" | "center";
  maxWidth?: number;
};

const GAP = 8;
const EDGE = 8;

export default function TipBubble({ children, side = "top", align = "center", maxWidth = 220 }: Props) {
  const marker = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  // Hover / focus on the host element (the nearest `group`, else the parent).
  useEffect(() => {
    const m = marker.current;
    const host = (m?.closest(".group") as HTMLElement | null) || m?.parentElement;
    if (!host) return;
    const show = () => setAnchor(host.getBoundingClientRect());
    const hide = () => {
      setAnchor(null);
      setPos(null);
    };
    host.addEventListener("mouseenter", show);
    host.addEventListener("mouseleave", hide);
    host.addEventListener("focusin", show);
    host.addEventListener("focusout", hide);
    return () => {
      host.removeEventListener("mouseenter", show);
      host.removeEventListener("mouseleave", hide);
      host.removeEventListener("focusin", show);
      host.removeEventListener("focusout", hide);
    };
  }, []);

  // While shown: any scroll or resize moves the control, so just close the tip.
  useEffect(() => {
    if (!anchor) return;
    const hide = () => {
      setAnchor(null);
      setPos(null);
    };
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [anchor]);

  // Measure the bubble, then place it.
  useLayoutEffect(() => {
    const el = bubble.current;
    if (!anchor || !el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left: number;
    let top: number;
    if (side === "right") {
      left = anchor.right + GAP;
      if (left + w > vw - EDGE) left = anchor.left - GAP - w;
      top = anchor.top + anchor.height / 2 - h / 2;
    } else {
      left =
        align === "left" ? anchor.left : align === "right" ? anchor.right - w : anchor.left + anchor.width / 2 - w / 2;
      top = anchor.top - GAP - h;
      if (top < EDGE) top = anchor.bottom + GAP;
    }
    left = Math.max(EDGE, Math.min(left, vw - w - EDGE));
    top = Math.max(EDGE, Math.min(top, vh - h - EDGE));
    setPos({ left, top });
  }, [anchor, side, align]);

  return (
    <>
      <span ref={marker} style={{ display: "none" }} aria-hidden />
      {anchor &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={bubble}
            role="tooltip"
            style={{
              position: "fixed",
              left: pos ? pos.left : 0,
              top: pos ? pos.top : 0,
              maxWidth,
              visibility: pos ? "visible" : "hidden",
              zIndex: 10000,
            }}
            className="pointer-events-none w-max rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-normal leading-normal text-left text-[#374151] shadow-md whitespace-normal"
          >
            {children}
          </div>,
          document.body
        )}
    </>
  );
}
