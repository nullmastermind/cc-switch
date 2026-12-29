import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ModalDragStrip } from "@/components/shell/AppPageHeader";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;

const DialogTrigger = DialogPrimitive.Trigger;

const DialogPortal = DialogPrimitive.Portal;

const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay> & {
    zIndex?: "base" | "nested" | "alert" | "top";
  }
>(({ className, zIndex = "base", ...props }, ref) => {
  const zIndexMap = {
    base: "z-40",
    nested: "z-50",
    alert: "z-[60]",
    top: "z-[110]",
  };

  return (
    <DialogPrimitive.Overlay
      ref={ref}
      className={cn(
        "fixed inset-0 bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        zIndexMap[zIndex],
        className,
      )}
      {...props}
    >
      <ModalDragStrip />
    </DialogPrimitive.Overlay>
  );
});
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

function isScrollableForWheel(node: Element, event: WheelEvent): boolean {
  const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
  if (horizontal) {
    if (node.scrollWidth <= node.clientWidth + 0.5) return false;
    const { overflowX } = window.getComputedStyle(node);
    return overflowX === "auto" || overflowX === "scroll";
  }
  if (node.scrollHeight <= node.clientHeight + 0.5) return false;
  const { overflowY } = window.getComputedStyle(node);
  return overflowY === "auto" || overflowY === "scroll";
}

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    zIndex?: "base" | "nested" | "alert" | "top";
    variant?: "default" | "fullscreen";
    overlayClassName?: string;
  }
>(
  (
    {
      className,
      children,
      zIndex = "base",
      variant = "default",
      overlayClassName,
      ...props
    },
    ref,
  ) => {
    const zIndexMap = {
      base: "z-40",
      nested: "z-50",
      alert: "z-[60]",
      top: "z-[110]",
    };

    // max-h keeps 56px free above and below: the fixed app header (48px, z-50) paints over base dialogs.
    // Centered with inset-0 + m-auto instead of translate(-50%): an odd content height puts translate
    // on a half pixel and WebKit resamples the whole dialog blurry on 1x displays (upstream #9238).
    const variantClass = {
      default:
        "fixed inset-0 m-auto flex h-fit flex-col w-[calc(100vw-32px)] max-w-lg max-h-[calc(100vh-112px)] border border-border-default bg-background text-foreground shadow-v7-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 rounded-dialog p-5 gap-4",
      fullscreen:
        "fixed inset-0 flex flex-col w-screen h-screen translate-x-0 translate-y-0 bg-surface text-fg-1 p-0 sm:rounded-none shadow-none",
    }[variant];

    const cleanupWheelRef = React.useRef<(() => void) | null>(null);
    const setRefs = React.useCallback(
      (node: React.ElementRef<typeof DialogPrimitive.Content> | null) => {
        cleanupWheelRef.current?.();
        cleanupWheelRef.current = null;
        if (node) {
          const onWheel = (event: WheelEvent) => {
            if (event.ctrlKey) return;
            for (
              let current: Element | null =
                event.target instanceof Element ? event.target : null;
              current;
              current = current.parentElement
            ) {
              if (isScrollableForWheel(current, event)) {
                event.stopPropagation();
                return;
              }
              if (current === node) break;
            }
          };
          node.addEventListener("wheel", onWheel, { passive: true });
          cleanupWheelRef.current = () => {
            node.removeEventListener("wheel", onWheel);
          };
        }
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    return (
      <DialogPortal>
        <DialogOverlay zIndex={zIndex} className={overlayClassName} />
        <DialogPrimitive.Content
          ref={setRefs}
          className={cn(variantClass, zIndexMap[zIndex], className)}
          onInteractOutside={(e) => {
            // 防止点击遮罩层关闭对话框
            e.preventDefault();
          }}
          {...props}
        >
          {children}
        </DialogPrimitive.Content>
      </DialogPortal>
    );
  },
);
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-left p-0 flex-shrink-0",
      className,
    )}
    {...props}
  />
);
DialogHeader.displayName = "DialogHeader";

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:items-center p-0 flex-shrink-0",
      className,
    )}
    {...props}
  />
);
DialogFooter.displayName = "DialogFooter";

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("text-title font-semibold", className)}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-body text-muted-foreground", className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
};
