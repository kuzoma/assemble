export interface PlaceSuggestion {
  id: string;
  name: string;
  address: string;
  lat: number;
  lon: number;
  mapsUrl: string;
}

export interface Coordinates {
  lat: number;
  lon: number;
}

export function buildGoogleMapsUrl(
  name: string,
  address: string,
  lat: number,
  lon: number
): string {
  const query = [name, address].filter(Boolean).join(", ");
  const encoded = encodeURIComponent(query || `${lat},${lon}`);
  const roundedLat = Number(lat.toFixed(6));
  const roundedLon = Number(lon.toFixed(6));
  return `https://www.google.com/maps/search/?api=1&query=${encoded}#coords=${roundedLat},${roundedLon}`;
}

export function parseCoordsFromUrl(url: string | null | undefined): Coordinates | null {
  if (!url) return null;
  const match = url.match(/#coords=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lon = Number(match[2]);
  if (
    Number.isNaN(lat) ||
    Number.isNaN(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return null;
  }
  return { lat, lon };
}

export function buildOsmEmbedUrl(lat: number, lon: number): string {
  const deltaLon = 0.018;
  const deltaLat = 0.011;
  const minLon = (lon - deltaLon).toFixed(6);
  const minLat = (lat - deltaLat).toFixed(6);
  const maxLon = (lon + deltaLon).toFixed(6);
  const maxLat = (lat + deltaLat).toFixed(6);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${lat.toFixed(
    6
  )}%2C${lon.toFixed(6)}`;
}
