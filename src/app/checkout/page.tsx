import CheckoutClient, { type CheckoutReturnStatus } from './checkout-client';

type CheckoutSearchParams = {
  plan?: string;
  billing?: string;
  topup?: string;
  /** Waffo hosted-checkout outcome appended by its return/cancel URLs. */
  status?: string;
  cancelled?: string;
  canceled?: string;
};

/** Normalize the query the Waffo hosted page returns with into a user-facing state. */
function normalizeReturnStatus({ status, cancelled, canceled }: CheckoutSearchParams): CheckoutReturnStatus | undefined {
  if (cancelled !== undefined || canceled !== undefined) return 'cancelled';
  switch ((status ?? '').toLowerCase()) {
    case 'cancelled':
    case 'canceled':
    case 'cancel':
      return 'cancelled';
    case 'failed':
    case 'error':
    case 'declined':
      return 'failed';
    case 'paid':
    case 'success':
      return 'paid';
    default:
      return undefined;
  }
}

export default function Checkout({ searchParams }: { searchParams: Promise<CheckoutSearchParams> }) {
  return <CheckoutContent searchParams={searchParams} />;
}

async function CheckoutContent({ searchParams }: { searchParams: Promise<CheckoutSearchParams> }) {
  const params = await searchParams;
  return (
    <CheckoutClient
      plan={params.plan === 'plus' ? 'plus' : 'basic'}
      billing={params.billing === 'annual' ? 'annual' : 'monthly'}
      topupDone={params.topup === 'done'}
      returnStatus={normalizeReturnStatus(params)}
    />
  );
}
