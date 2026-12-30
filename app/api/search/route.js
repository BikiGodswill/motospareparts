import { NextResponse } from "next/server";
import { searchProducts, featuredProducts, getSettings } from "@/lib/data";

export async function GET(request) {
  const q = (new URL(request.url).searchParams.get("q") || "")
    .trim()
    .slice(0, 80);
  try {
    const found = q ? (await searchProducts({ q }, { size: 6 })).products : [];
    const [suggested, settings] = await Promise.all([
      found.length ? [] : featuredProducts(3),
      getSettings(),
    ]);
    const map = (p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.effective_price,
      currency: p.currency || settings.currency,
      image:
        [...p.product_images].sort((a, b) => a.position - b.position)[0]?.url ||
        null,
    });
    return NextResponse.json(
      { results: found.map(map), suggested: suggested.map(map) },
      { headers: { "Cache-Control": "public, s-maxage=30" } },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
