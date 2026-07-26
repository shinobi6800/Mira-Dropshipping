import { notFound } from "next/navigation";
import Link from "next/link";
import { getActiveProducts } from "@/lib/products";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProductCategory } from "@/lib/supabase/types";

const VALID_CATEGORIES: ProductCategory[] = ["recovery", "beauty", "health"];

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  if (!VALID_CATEGORIES.includes(category as ProductCategory)) notFound();

  const products = await getActiveProducts(category as ProductCategory);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold capitalize">{category}</h1>

      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <Link key={product.id} href={`/products/${product.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader className="p-0">
                {product.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="aspect-square w-full rounded-t-xl object-cover"
                  />
                ) : (
                  <div className="aspect-square w-full rounded-t-xl bg-accent" />
                )}
              </CardHeader>
              <CardContent className="p-4">
                <CardTitle className="line-clamp-2 text-sm">{product.title}</CardTitle>
                <p className="mt-2 font-semibold">${product.your_price.toFixed(2)}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
