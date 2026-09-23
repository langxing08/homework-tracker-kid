import CheckoutClient from './checkout-client';

export default function Checkout({ searchParams }: { searchParams: Promise<{ plan?: string; billing?: string; topup?: string }> }) {
  return <CheckoutContent searchParams={searchParams} />;
}

async function CheckoutContent({ searchParams }: { searchParams: Promise<{ plan?: string; billing?: string; topup?: string }> }) {
  const { plan = 'basic', billing = 'monthly', topup } = await searchParams;
  return (
    <CheckoutClient
      plan={plan === 'plus' ? 'plus' : 'basic'}
      billing={billing === 'annual' ? 'annual' : 'monthly'}
      topupDone={topup === 'done'}
    />
  );
}
