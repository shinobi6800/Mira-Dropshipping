import Link from "next/link";
import { getActiveProducts } from "@/lib/products";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ProductsPage() {
  const products = await getActiveProducts();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Shop all products</h1>

      {products.length === 0 ? (
        <p className="text-muted-foreground">
          No products yet — sync your AliExpress catalog to populate this page.
        </p>
      ) : (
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
                  <p className="mt-2 font-semibold">
                    ${product.your_price.toFixed(2)}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
