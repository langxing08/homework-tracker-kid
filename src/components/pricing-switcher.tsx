'use client';

import { useState } from 'react';
import { PricingPlanCard } from '@/components/pricing-plan-card';

type BillingPeriod = 'annual' | 'monthly';

/**
 * Annual totals in USD. Checkout always charges these amounts — the annual
 * cards only display total/12 rounded to 2 decimals as the monthly average
 * price; the annual total itself never appears on the page.
 */
const ANNUAL_TOTALS = { basic: 99, plus: 199 } as const;

/** Monthly average of an annual total, e.g. 99 → "$8.25", 199 → "$16.58". */
const monthlyAverage = (annualTotal: number) => `${(annualTotal / 12).toFixed(2)}`;

/**
 * Savings vs paying monthly, hardcoded on the annual cards: 99 vs 118.8 and
 * 199 vs 238.8 both work out to ~17% off, so the copy is fixed here instead
 * of derived at runtime (no float rounding shows up in the label).
 */
const SAVINGS_VS_MONTHLY = 'Save ~17% vs monthly';

const plans = {
  annual: {
    label: 'Annual',
    recommended: true,
    cards: [
      { name: 'Basic', description: 'For families who need a simple weekly homework system.', price: monthlyAverage(ANNUAL_TOTALS.basic), savingsBadge: SAVINGS_VS_MONTHLY, childrenLabel: 'Up to 2 children', features: ['Weekly homework and class tasks', 'Parent dashboard', 'Child browser space', 'Current week and up to 4 weeks of history'], plan: 'basic' as const },
      { name: 'Plus', description: 'For families managing more children and a longer planning history.', price: monthlyAverage(ANNUAL_TOTALS.plus), savingsBadge: SAVINGS_VS_MONTHLY, childrenLabel: 'Up to 5 children', features: ['Everything in Basic', 'Full history for the current subscription period', 'Up to 30 tasks per child per day'], plan: 'plus' as const, featured: true },
    ],
  },
  monthly: {
    label: 'Monthly',
    recommended: false,
    cards: [
      { name: 'Basic', description: 'For families who need a simple weekly homework system.', price: '$9.90', childrenLabel: 'Up to 2 children', features: ['Weekly homework and class tasks', 'Parent dashboard', 'Child browser space', 'Current week and up to 4 weeks of history'], plan: 'basic' as const },
      { name: 'Plus', description: 'For families managing more children and a longer planning history.', price: '$19.90', childrenLabel: 'Up to 5 children', features: ['Everything in Basic', 'Full history for the current subscription period', 'Up to 30 tasks per child per day'], plan: 'plus' as const, featured: true },
    ],
  },
} as const;

export function PricingSwitcher() {
  const [billing, setBilling] = useState<BillingPeriod>('annual');
  const current = plans[billing];

  return (
    <div className="pricing-switcher">
      <div className="pricing-tabs" role="tablist" aria-label="Billing period">
        {(Object.entries(plans) as [BillingPeriod, typeof plans.annual][]).map(([period, plan]) => (
          <button
            key={period}
            type="button"
            role="tab"
            aria-selected={billing === period}
            className={`pricing-tab${billing === period ? ' active' : ''}`}
            onClick={() => setBilling(period)}
          >
            <span>{plan.label}</span>
            {plan.recommended && <small>Recommended</small>}
          </button>
        ))}
      </div>
      <div className="pricing-panel">
        <div className="pricing" role="tabpanel" aria-label={`${current.label} plans`}>
          {current.cards.map((card) => (
            <PricingPlanCard key={card.plan} {...card} billing={billing} />
          ))}
        </div>
      </div>
    </div>
  );
}
