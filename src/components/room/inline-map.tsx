"use client";

import { useState } from "react";
import { MapPin, Minus, Plus } from "lucide-react";

interface InlineMapProps {
  lat: number;
  lon: number;
  label: string;
  heightClassName?: string;
}

const TILE_SIZE = 256;
const DX_RANGE = [-2, -1, 0, 1, 2];
const DY_RANGE = [-1, 0, 1];

export function InlineMap({
  lat,
  lon,
  label,
  heightClassName = "h-48",
}: InlineMapProps) {
  const [zoom, setZoom] = useState(14);

  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const worldSize = TILE_SIZE * Math.pow(2, zoom);
  const worldX = ((lon + 180) / 360) * worldSize;
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const worldY =
    (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * worldSize;

  const centerTileX = Math.floor(worldX / TILE_SIZE);
  const centerTileY = Math.floor(worldY / TILE_SIZE);
  const offsetInTileX = worldX - centerTileX * TILE_SIZE;
  const offsetInTileY = worldY - centerTileY * TILE_SIZE;

  // In our 5x3 grid, centerTile is at column index 2, row index 1
  const pinInGridX = 2 * TILE_SIZE + offsetInTileX;
  const pinInGridY = 1 * TILE_SIZE + offsetInTileY;

  return (
    <div
      role="region"
      aria-label={`Map showing ${label}`}
      className={`relative w-full overflow-hidden bg-subtle select-none ${heightClassName}`}
    >
      {/* Centered slippy-map tile layer */}
      <div
        aria-hidden="true"
        style={{
          width: `${DX_RANGE.length * TILE_SIZE}px`,
          height: `${DY_RANGE.length * TILE_SIZE}px`,
          left: `calc(50% - ${pinInGridX.toFixed(1)}px)`,
          top: `calc(50% - ${pinInGridY.toFixed(1)}px)`,
        }}
        className="pointer-events-none absolute"
      >
        {DY_RANGE.map((dy) =>
          DX_RANGE.map((dx) => {
            const tx = centerTileX + dx;
            const ty = centerTileY + dy;
            const left = (dx + 2) * TILE_SIZE;
            const top = (dy + 1) * TILE_SIZE;

            return (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={`${zoom}-${tx}-${ty}`}
                src={`/api/map-tile?z=${zoom}&x=${tx}&y=${ty}`}
                alt=""
                width={TILE_SIZE}
                height={TILE_SIZE}
                loading="lazy"
                style={{ left: `${left}px`, top: `${top}px` }}
                className="absolute h-64 w-64 max-w-none"
              />
            );
          })
        )}
      </div>

      {/* Custom accent-themed map pin anchored at exact coordinate center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full flex flex-col items-center"
      >
        <span className="mb-1 max-w-48 truncate rounded-full border border-accent-border bg-surface/95 px-2.5 py-0.5 text-[11px] font-semibold text-ink shadow-sm">
          {label}
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-accent text-ink-on-accent shadow-md">
          <MapPin className="h-4 w-4" strokeWidth={2.3} />
        </span>
      </div>

      {/* Zoom controls */}
      <div className="absolute top-2.5 right-2.5 flex flex-col overflow-hidden rounded-lg border border-border-strong bg-surface/95 shadow-sm">
        <button
          type="button"
          aria-label="Zoom in map"
          disabled={zoom >= 17}
          onClick={() => setZoom((z) => Math.min(17, z + 1))}
          className="flex h-8 w-8 items-center justify-center text-ink hover:bg-subtle disabled:opacity-40"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Zoom out map"
          disabled={zoom <= 11}
          onClick={() => setZoom((z) => Math.max(11, z - 1))}
          className="flex h-8 w-8 items-center justify-center border-t border-hairline text-ink hover:bg-subtle disabled:opacity-40"
        >
          <Minus aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Required OpenStreetMap attribution */}
      <span className="absolute right-2 bottom-1.5 rounded bg-surface/85 px-1.5 py-0.5 text-[10px] text-ink-secondary">
        © OpenStreetMap
      </span>
    </div>
  );
}
