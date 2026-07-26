import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/products";
import { Button } from "@/components/ui/button";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-xl bg-accent">
          {product.images?.[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0]}
              alt={product.title}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div>
          <h1 className="text-2xl font-semibold">{product.title}</h1>
          <p className="mt-2 text-xl font-semibold">${product.your_price.toFixed(2)}</p>
          <p className="mt-4 text-muted-foreground">{product.description}</p>

          {/* TODO: wire up variant selector once product_variants data exists */}

          <form action="/api/cart/add" method="POST" className="mt-6">
            <input type="hidden" name="productId" value={product.id} />
            <Button type="submit" size="lg">
              Add to cart
            </Button>
          </form>

          <p className="mt-4 text-sm text-muted-foreground">
            Ships from our fulfillment partner — typical delivery 10&ndash;20 business days.
          </p>
        </div>
      </div>
    </main>
  );
}
