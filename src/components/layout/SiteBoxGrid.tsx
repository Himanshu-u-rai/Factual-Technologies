'use client';

import { usePathname } from "next/navigation";
import ShapeGrid from "@/components/ui/ShapeGrid";
import { DEFAULT_BOX_GRID, hexToRgba, sanitizeBoxGrid } from "@/lib/site-defaults";
import { useSiteContent } from "@/lib/site-store";

/** Global interactive architectural box grid backdrop across public routes. */
export default function SiteBoxGrid() {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const config = sanitizeBoxGrid(content.boxGrid ?? DEFAULT_BOX_GRID);

  if (pathname?.startsWith("/admin") || !config.enabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{ opacity: config.opacity }}
    >
      <ShapeGrid
        cellSize={config.cellSize}
        shape={config.shape}
        interactive={config.interactive}
        lineColor={hexToRgba(config.lineColor, config.lineOpacity)}
        hoverFill={hexToRgba(config.accentColor, config.hoverOpacity)}
        hoverBorder={hexToRgba(
          config.accentColor,
          Math.min(0.65, config.hoverOpacity * 3.8)
        )}
      />
    </div>
  );
}
