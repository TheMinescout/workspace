import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ChopPreview, MAX_MARK_LENGTH, type ChopFontId } from "@/components/chop-preview";
import { DiameterControl } from "@/components/diameter-control";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { ToolIllustration } from "@/components/tool-drawings";
import { StlThumbnail } from "@/components/stl-thumbnail";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CHOP_DIAMETER } from "@/lib/chop";
import { getProduct, PRODUCTS, quoteFor } from "@/lib/products";
import { pageHead, productLd } from "@/lib/seo";
import { money } from "@/lib/utils";

export const Route = createFileRoute("/tools/$slug")({
  head: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) return {};
    return pageHead({
      title: `${product.headline} — The Chop Lab`,
      description: product.seoDescription,
      path: `/tools/${product.slug}`,
      ld: productLd(product),
    });
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const product = getProduct(slug);
  const [mark, setMark] = useState("TL");
  const [markFont, setMarkFont] = useState<ChopFontId>("segoe");
  const [diameterMm, setDiameterMm] = useState<number>(CHOP_DIAMETER.initial);
  if (!product) throw notFound();

  const related = PRODUCTS.filter(
    (p) => p.slug !== product.slug && (p.category === product.category || p.kind === product.kind),
  ).slice(0, 3);
  const estimate = quoteFor(product);
  const configureSearch =
    product.kind === "chop"
      ? { product: product.slug, diameter: diameterMm }
      : { product: product.slug };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">
        <Link to="/tools" className="hover:text-fg">
          Tools
        </Link>
        <span className="px-2">/</span>
        {product.name}
      </p>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-start">
        {product.gallery?.length ? (
          <ProductGallery images={product.gallery} />
        ) : (
          <div className="overflow-hidden rounded-xl bg-bg-warm shadow-lift">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                loading="eager"
                decoding="async"
                className="img-frame aspect-[4/3] w-full object-cover"
              />
            ) : product.stlFile ? (
              <StlThumbnail
                url={product.stlFile}
                alt={product.name}
                className="img-frame aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-muted">
                <ToolIllustration drawing={product.drawing} className="h-48 w-48" />
              </div>
            )}
          </div>
        )}

        <div>
          {product.bestSeller ? (
            <p className="text-xs font-medium uppercase tracking-wider text-primary">Best seller</p>
          ) : null}
          <h1 className="mt-1 font-display text-4xl font-medium tracking-tight sm:text-5xl">
            {product.headline}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {product.name} · {product.tagline}
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted">{product.longDescription}</p>

          <div className="mt-8 grid grid-cols-2 gap-4 border-y border-border py-5 text-sm">
            <div>
              <p className="text-muted">Quote target</p>
              <p className="mt-1 font-display text-2xl tabular-nums">{money(estimate)}</p>
              <p className="mt-1 text-xs text-muted">
                {[
                  `${money(product.basePrice)} base`,
                  product.estimatedHours > 0 ? `${money(product.hourlyRate)}/hr design` : null,
                  product.printRate ? `${money(product.printRate)}/hr print` : null,
                ]
                  .filter(Boolean)
                  .join(" + ")}
                {product.estimatedHours > 0 ? ` · ~${product.estimatedHours} hr CAD` : ""}
                {product.estimatedPrintHours ? ` · ~${product.estimatedPrintHours} hr print` : ""}
              </p>
            </div>
            <div>
              <p className="text-muted">Turnaround</p>
              <p className="mt-1 font-display text-2xl">3–5 days</p>
              <p className="mt-1 text-xs text-muted">
                {product.kind === "print"
                  ? "After CAD and slice review"
                  : "After artwork is approved"}
              </p>
            </div>
          </div>

          <ul className="mt-8 space-y-3">
            {product.features.map((f) => (
              <li key={f} className="flex gap-3 text-sm">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                {f}
              </li>
            ))}
          </ul>

          <dl className="mt-8 grid grid-cols-3 gap-3 text-sm">
            {product.specs.map((s) => (
              <div key={s.label} className="rounded-lg bg-surface p-3 shadow-lift">
                <dt className="text-xs text-muted">{s.label}</dt>
                <dd className="mt-1">{s.value}</dd>
              </div>
            ))}
          </dl>

          {product.kind === "chop" ? (
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-start">
              <ChopPreview
                text={mark}
                size="sm"
                font={markFont}
                diameterMm={diameterMm}
                interactive
                onFontChange={setMarkFont}
                className="mx-auto shrink-0"
              />
              <div className="min-w-0 flex-1">
                <label htmlFor="product-mark" className="text-xs font-medium uppercase tracking-wider text-muted">
                  Try your mark
                </label>
                <Input
                  id="product-mark"
                  value={mark}
                  maxLength={MAX_MARK_LENGTH}
                  onChange={(e) => setMark(e.target.value)}
                  className="mt-2"
                />
                <p className="mt-2 text-xs text-muted">
                  Preview the impression before you send it. Designs with more than
                  three letters have a higher chance of impression issues.
                </p>
                <div className="mt-4">
                  <DiameterControl
                    id="product-diameter"
                    valueMm={diameterMm}
                    onChangeMm={setDiameterMm}
                  />
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/configure" search={configureSearch}>
                Configure this tool
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            {product.digital ? null : product.kind === "print" ? (
              <Button asChild size="lg" variant="secondary">
                <Link to="/files">Browse ready-made STLs</Link>
              </Button>
            ) : (
              <Button asChild size="lg" variant="secondary">
                <Link to="/files">Need the STL instead?</Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="mt-20">
          <h2 className="font-display text-3xl font-medium tracking-tight">Also on the bench</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
