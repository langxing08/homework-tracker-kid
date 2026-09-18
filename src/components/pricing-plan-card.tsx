'use client';

import Link from 'next/link';
import { useState } from 'react';

type PricingPlanCardProps = {
  name: string;
  description: string;
  monthly: string;
  annual: string;
  childrenLabel: string;
  features: string[];
  plan: 'basic' | 'plus';
  featured?: boolean;
};

export function PricingPlanCard({
  name,
  description,
  monthly,
  annual,
  childrenLabel,
  features,
  plan,
  featured = false,
}: PricingPlanCardProps) {
  const [billing, setBilling] = useState<'annual' | 'monthly'>('annual');
  const selectedPrice = billing === 'annual' ? annual : monthly;
  const checkoutHref = `/checkout?plan=${plan}${billing === 'monthly' ? '&billing=monthly' : ''}`;

  return (
    <div className={`price-card${featured ? ' featured' : ''}`}>
      <div className="price-card-head">
        <div>
          <h3>{name}</h3>
          <p className="muted">{description}</p>
        </div>
        {featured && <span className="plan-badge">Best value</span>}
      </div>
      <div className="billing-options" aria-label={`${name} billing period`}>
        <button
          type="button"
          className={billing === 'annual' ? 'billing-option selected' : 'billing-option'}
          onClick={() => setBilling('annual')}
          aria-pressed={billing === 'annual'}
        >
          <span>Annual</span>
          <strong>{annual}</strong>
          <small>Recommended</small>
        </button>
        <button
          type="button"
          className={billing === 'monthly' ? 'billing-option selected' : 'billing-option'}
          onClick={() => setBilling('monthly')}
          aria-pressed={billing === 'monthly'}
        >
          <span>Monthly</span>
          <strong>{monthly}</strong>
          <small>Flexible</small>
        </button>
      </div>
      <div className="price-selected"><strong>{selectedPrice}</strong><small>{billing === 'annual' ? '/ year' : '/ month'}</small></div>
      <p className="plan-limit">{childrenLabel}</p>
      <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      <Link className={featured ? 'btn btn-primary' : 'btn btn-outline'} href={checkoutHref}>Choose {name}</Link>
    </div>
  );
}
