export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Order {id}</h1>
      <p className="mt-2 text-muted-foreground">
        TODO: show order + ae_orders status, tracking, and a manual retry button
        for orders in failed_needs_attention.
      </p>
    </main>
  );
}
