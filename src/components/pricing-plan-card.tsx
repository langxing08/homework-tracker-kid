import Link from 'next/link';

type PricingPlanCardProps = {
  name: string;
  description: string;
  price: string;
  billing: 'annual' | 'monthly';
  childrenLabel: string;
  features: readonly string[];
  plan: 'basic' | 'plus';
  featured?: boolean;
};

export function PricingPlanCard({ name, description, price, billing, childrenLabel, features, plan, featured = false }: PricingPlanCardProps) {
  return (
    <div className={`price-card${featured ? ' featured' : ''}`}>
      <div className="price-card-head"><div><h3>{name}</h3><p className="muted">{description}</p></div>{featured && <span className="plan-badge">Best value</span>}</div>
      <div className="price-selected"><strong>{price}</strong><small>{billing === 'annual' ? '/ year' : '/ month'}</small></div>
      <p className="plan-limit">{childrenLabel}</p>
      <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <Link className={featured ? 'btn btn-primary' : 'btn btn-outline'} href={`/checkout?plan=${plan}&billing=${billing}`}>Choose {name}</Link>
    </div>
  );
}
