import Link from 'next/link';

type PricingPlanCardProps = {
  name: string;
  description: string;
  price: string;
  billing: 'annual' | 'monthly';
  childrenLabel: string;
  features: string[];
  plan: 'basic' | 'plus';
  featured?: boolean;
};

export function PricingPlanCard({
  name,
  description,
  price,
  billing,
  childrenLabel,
  features,
  plan,
  featured = false,
}: PricingPlanCardProps) {
  const billingLabel = billing === 'annual' ? '/ year' : '/ month';
  const checkoutHref = `/checkout?plan=${plan}&billing=${billing}`;

  return (
    <div className={`price-card${featured ? ' featured' : ''}`}>
      <div className="price-card-head">
        <div>
          <h3>{name}</h3>
          <p className="muted">{description}</p>
        </div>
        {featured && <span className="plan-badge">Best value</span>}
      </div>
      <div className="price-selected"><strong>{price}</strong><small>{billingLabel}</small></div>
      <p className="plan-limit">{childrenLabel}</p>
      <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <Link className={featured ? 'btn btn-primary' : 'btn btn-outline'} href={checkoutHref}>Choose {name}</Link>
    </div>
  );
}
