import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const z = Number(request.nextUrl.searchParams.get("z"));
  const x = Number(request.nextUrl.searchParams.get("x"));
  const y = Number(request.nextUrl.searchParams.get("y"));

  if (
    !Number.isInteger(z) ||
    !Number.isInteger(x) ||
    !Number.isInteger(y) ||
    z < 1 ||
    z > 18
  ) {
    return new NextResponse("Invalid tile coordinates", { status: 400 });
  }

  const maxIndex = 1 << z;
  const wrappedX = ((x % maxIndex) + maxIndex) % maxIndex;
  if (y < 0 || y >= maxIndex) {
    return new NextResponse("Out of bounds", { status: 400 });
  }

  const tileUrl = `https://tile.openstreetmap.org/${z}/${wrappedX}/${y}.png`;

  try {
    const upstream = await fetch(tileUrl, {
      headers: {
        "User-Agent": "AssembleOutingPlanner/1.0 (https://localhost:3000)",
        Accept: "image/png,image/*,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(6000),
    });

    if (!upstream.ok) {
      return new NextResponse("Tile unavailable", { status: 502 });
    }

    const buffer = await upstream.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") || "image/png",
        "Cache-Control": "public, max-age=604800, immutable",
      },
    });
  } catch {
    return new NextResponse("Tile fetch failed", { status: 502 });
  }
}
