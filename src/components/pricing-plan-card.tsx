import Link from 'next/link';

type PricingPlanCardProps = {
  name: string;
  description: string;
  /** Big displayed price: the per-month rate. Annual cards show the monthly average of the yearly price. */
  price: string;
  billing: 'annual' | 'monthly';
  /** Annual-only savings badge vs monthly pricing (e.g. ~17% off); the raw yearly total stays at checkout. */
  savingsLabel?: string;
  childrenLabel: string;
  features: readonly string[];
  plan: 'basic' | 'plus';
  featured?: boolean;
};

export function PricingPlanCard({ name, description, price, billing, savingsLabel, childrenLabel, features, plan, featured = false }: PricingPlanCardProps) {
  return (
    <div className={`price-card${featured ? ' featured' : ''}`}>
      <div className="price-card-head"><div><h3>{name}</h3><p className="muted">{description}</p></div>{featured && <span className="plan-badge">Best value</span>}</div>
      <div className="price-selected"><strong>{price}</strong><small>/ month</small>{billing === 'annual' && savingsLabel ? <span className="plan-badge">{savingsLabel}</span> : null}</div>
      <p className="plan-limit">{childrenLabel}</p>
      <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <Link className={featured ? 'btn btn-primary' : 'btn btn-outline'} href={`/checkout?plan=${plan}&billing=${billing}`}>Choose {name}</Link>
    </div>
  );
}
