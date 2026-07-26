export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Thank you for your order!</h1>
      <p className="mt-2 text-muted-foreground">Order #{orderId}</p>
      <p className="mt-4 text-muted-foreground">
        TODO: fetch and display order summary + estimated delivery window from Supabase.
      </p>
    </main>
  );
}
