import { NextResponse, type NextRequest } from "next/server";
import { buildGoogleMapsUrl, type PlaceSuggestion } from "@/lib/maps";

interface PhotonFeature {
  geometry?: {
    coordinates?: [number, number];
  };
  properties?: {
    osm_id?: number;
    osm_type?: string;
    name?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    city?: string;
    state?: string;
    country?: string;
  };
}

interface NominatimItem {
  place_id: number;
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
}

async function searchPhoton(query: string): Promise<PlaceSuggestion[]> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
    query
  )}&limit=6&lang=en`;

  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "AssembleOutingPlanner/1.0",
    },
    signal: AbortSignal.timeout(4500),
  });

  if (!res.ok) {
    throw new Error(`Photon HTTP ${res.status}`);
  }

  const data = (await res.json()) as { features?: PhotonFeature[] };
  const results: PlaceSuggestion[] = [];
  const seen = new Set<string>();

  for (const feature of data.features ?? []) {
    const coords = feature.geometry?.coordinates;
    const props = feature.properties;
    if (!coords || !props) continue;

    const [lon, lat] = coords;
    const streetLine = [props.housenumber, props.street].filter(Boolean).join(" ");
    const name =
      props.name ||
      streetLine ||
      props.district ||
      props.city ||
      "Pinned location";

    const addressParts = [
      props.name && streetLine ? streetLine : null,
      props.district,
      props.city,
      props.state,
      props.country,
    ].filter((part): part is string => Boolean(part && part !== name));

    const address = addressParts.join(", ");
    const dedupeKey = `${name.toLowerCase()}|${address.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    results.push({
      id: `${props.osm_type ?? "p"}-${props.osm_id ?? results.length}-${lat.toFixed(4)}`,
      name,
      address,
      lat,
      lon,
      mapsUrl: buildGoogleMapsUrl(name, address, lat, lon),
    });
  }

  return results;
}

async function searchNominatimFallback(query: string): Promise<PlaceSuggestion[]> {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&q=${encodeURIComponent(
    query
  )}`;

  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "Accept-Language": "en",
      "User-Agent": "AssembleOutingPlanner/1.0",
    },
    signal: AbortSignal.timeout(4500),
  });

  if (!res.ok) return [];

  const items = (await res.json()) as NominatimItem[];
  return items.map((item) => {
    const parts = item.display_name.split(",").map((s) => s.trim());
    const name = item.name?.trim() || parts[0] || "Pinned location";
    const address = parts
      .filter((p, idx) => !(idx === 0 && p.toLowerCase() === name.toLowerCase()))
      .slice(0, 4)
      .join(", ");
    const lat = Number(item.lat);
    const lon = Number(item.lon);

    return {
      id: `nom-${item.place_id}`,
      name,
      address,
      lat,
      lon,
      mapsUrl: buildGoogleMapsUrl(name, address, lat, lon),
    };
  });
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2 || q.length > 120) {
    return NextResponse.json({ places: [] });
  }

  try {
    const places = await searchPhoton(q);
    return NextResponse.json({ places });
  } catch {
    try {
      const fallback = await searchNominatimFallback(q);
      return NextResponse.json({ places: fallback });
    } catch {
      return NextResponse.json({ places: [] });
    }
  }
}
