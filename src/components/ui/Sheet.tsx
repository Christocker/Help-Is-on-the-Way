"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Icon } from "@/components/ui/Icon";

export type SheetHandle = { close: () => void };

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const isPhone = () => window.matchMedia("(max-width: 639px)").matches;

// Reference-count open dialogs so closing the top one of a stack doesn't
// re-enable background scrolling early.
let openCount = 0;
function lockScroll() {
  if (++openCount === 1) document.documentElement.style.overflow = "hidden";
  return () => {
    if (--openCount === 0) document.documentElement.style.overflow = "";
  };
}

/**
 * Opens a native <dialog> on mount (focus trap, Escape and top layer for free)
 * and returns a close function that plays the exit before calling `onClose`.
 */
export function useDialog(onClose: () => void) {
  const el = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const d = el.current;
    if (!d) return;
    if (!d.open) d.showModal();
    const unlock = lockScroll();
    return () => {
      unlock();
      d.close();
    };
  }, []);

  const close = useCallback(() => {
    const d = el.current;
    if (!d || closing.current) return;
    closing.current = true;
    d.dataset.closing = "";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slideDown = d.classList.contains("sheet") && isPhone();
    const exit = d.animate(
      slideDown ? { transform: "translate3d(0, 100%, 0)" } : { transform: "scale(0.96)", opacity: 0 },
      { duration: reduce ? 1 : 240, easing: EASE, fill: "forwards" }
    );
    // Browsers may pause animations in the background; never wait forever.
    void Promise.race([exit.finished.catch(() => {}), new Promise((r) => setTimeout(r, 400))]).then(() =>
      onCloseRef.current()
    );
  }, []);

  return { el, close, closing };
}

/**
 * Bottom sheet on phones, centred panel on larger screens. Mount it to open.
 * Dragging writes to the element directly, so React never re-renders during a
 * gesture.
 */
export function Sheet({
  onClose,
  title,
  description,
  children,
  ref,
}: {
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  ref?: Ref<SheetHandle>;
}) {
  const { el, close, closing } = useDialog(onClose);
  useImperativeHandle(ref, () => ({ close }), [close]);

  const drag = useRef<{ panel: HTMLElement; y: number; t: number; dy: number } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!isPhone() || closing.current || (e.target as Element).closest("button")) return;
    const panel = e.currentTarget.closest("dialog")!;
    drag.current = { panel, y: e.clientY, t: e.timeStamp, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    panel.style.transition = "none";
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    drag.current.panel.style.transform = `translate3d(0, ${drag.current.dy}px, 0)`;
  };
  const onPointerUp = (e: PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    drag.current = null;
    const speed = g.dy / Math.max(1, e.timeStamp - g.t);
    if (g.dy > 120 || (g.dy > 24 && speed > 0.5)) return close();
    g.panel.style.transition = `transform 0.4s ${EASE}`;
    g.panel.style.transform = "";
  };

  return (
    <dialog
      ref={el}
      className="sheet"
      aria-label={title}
      onCancel={(e) => {
        // File pickers bubble their own cancel event.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <header
        className="relative shrink-0 touch-none select-none px-5 pb-3 pt-6 sm:px-6"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className="absolute left-1/2 top-2 h-[5px] w-9 -translate-x-1/2 rounded-full bg-foreground/20 sm:hidden" />
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            {/* First focus target, so phones don't open the keyboard. */}
            <h2 tabIndex={-1} autoFocus className="text-[22px] font-bold leading-tight tracking-tight">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-[15px] text-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="press flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground/[0.07] text-muted"
          >
            <Icon name="x" className="size-[18px]" strokeWidth={2.6} />
          </button>
        </div>
      </header>
      <div className="sheet-body px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-1 sm:px-6">{children}</div>
    </dialog>
  );
}
