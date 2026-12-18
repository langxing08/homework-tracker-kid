import Link from 'next/link';

type PricingPlanCardProps = {
  name: string;
  description: string;
  price: string;
  billing: 'annual' | 'monthly';
  /** Optional caption under the price, e.g. "Billed annually as $99". */
  billingCaption?: string;
  childrenLabel: string;
  features: readonly string[];
  plan: 'basic' | 'plus';
  featured?: boolean;
};

export function PricingPlanCard({ name, description, price, billing, billingCaption, childrenLabel, features, plan, featured = false }: PricingPlanCardProps) {
  return (
    <div className={`price-card${featured ? ' featured' : ''}`}>
      <div className="price-card-head"><div><h3>{name}</h3><p className="muted">{description}</p></div>{featured && <span className="plan-badge">Best value</span>}</div>
      <div className="price-selected"><strong>{price}</strong><small>/ month</small></div>
      {billingCaption && <p className="muted">{billingCaption}</p>}
      <p className="plan-limit">{childrenLabel}</p>
      <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <Link className={featured ? 'btn btn-primary' : 'btn btn-outline'} href={`/checkout?plan=${plan}&billing=${billing}`}>Choose {name}</Link>
    </div>
  );
}
