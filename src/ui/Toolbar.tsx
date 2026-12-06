import {
  autoUpdate,
  computePosition,
  offset,
  flip,
  shift,
  inline,
} from "@floating-ui/dom";
import { useLayoutEffect, useRef } from "react";
import { colors, palette, type ColorId } from "../lib/palette";
import { HighlightActions } from "./HighlightActions";
export function Toolbar({
  anchor,
  busy,
  count,
  logoUrl,
  onColor,
  onDelete,
  onClear,
}: {
  anchor: Range | Element;
  busy: boolean;
  count: number;
  logoUrl: string;
  onColor: (color: ColorId) => void;
  onDelete?: () => void;
  onClear?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const selectedColor =
    anchor instanceof Element
      ? anchor.getAttribute("data-glosule-color")
      : null;
  useLayoutEffect(() => {
    const panel = ref.current!;
    const target =
      anchor instanceof Element
        ? anchor
        : {
            contextElement:
              anchor.startContainer.parentElement ?? document.body,
            getBoundingClientRect: () => anchor.getBoundingClientRect(),
            getClientRects: () => anchor.getClientRects(),
          };
    let live = true;
    const place = (x: number, y: number) => {
      if (live)
        Object.assign(panel.style, {
          left: x + "px",
          top: y + "px",
          visibility: "visible",
        });
    };
    const placeInViewport = () =>
      place(
        Math.max(8, (window.innerWidth - panel.offsetWidth) / 2),
        Math.max(8, window.innerHeight - panel.offsetHeight - 8),
      );
    let stop: (() => void) | undefined;
    try {
      stop = autoUpdate(target, panel, () => {
        void computePosition(target, panel, {
          placement: "top",
          strategy: "fixed",
          middleware: [inline(), offset(8), flip(), shift({ padding: 8 })],
        })
          .then(({ x, y }) => place(x, y))
          .catch(placeInViewport);
      });
    } catch {
      placeInViewport();
    }
    return () => {
      live = false;
      stop?.();
    };
  }, [anchor]);
  return (
    <div
      ref={ref}
      className="toolbar glosule-panel"
      role="toolbar"
      aria-label="Highlight colors"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="glosule-panel-header">
        <div className="toolbar-brand">
          <img src={logoUrl} width={18} height={18} alt="" />
          <div className="glosule-wordmark">Glosule</div>
        </div>
        <span className="toolbar-count">{count} saved</span>
      </div>
      <div className="swatch-grid">
        {colors.map((color) => (
          <button
            className="swatch"
            key={color}
            title={color}
            aria-label={color}
            aria-pressed={onDelete ? color === selectedColor : undefined}
            disabled={busy}
            onClick={() => onColor(color)}
            style={{
              backgroundColor: `light-dark(${palette[color].swatch}, ${palette[color].darkSwatch})`,
            }}
          />
        ))}
      </div>
      <HighlightActions busy={busy} onDelete={onDelete} onClear={onClear} />
    </div>
  );
}
