import React, { useState } from 'react';
import { Check, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';

interface PlanTier {
  id: 'Free' | 'Chatbot Plus' | 'Chatbot Pro';
  name: string;
  price: string;
  cadence: string;
  audience: string;
  limits: string;
  features: string[];
}

const PLANS: PlanTier[] = [
  {
    id: 'Free',
    name: 'Free',
    price: '$0',
    cadence: 'forever',
    audience: 'For personal exploration',
    limits: 'Standard K2.8 Preview High access · Local & server workspace sync',
    features: [
      'K2.8 Preview High & Fast Lite chat',
      'Project workspaces & file attachments',
      '3D Make studio & Slides generator',
      'Installable PWA on mobile & desktop',
    ],
  },
  {
    id: 'Chatbot Plus',
    name: 'Chatbot Plus',
    price: '$19',
    cadence: 'per month',
    audience: 'For daily creators & engineers',
    limits: 'Higher context & priority concurrency',
    features: [
      'Everything in Free',
      'Priority K2.8 Web Research & Extended Reasoning',
      'Expanded file & PDF workspace quota',
      'Faster multi-slide & 3D assembly throughput',
    ],
  },
  {
    id: 'Chatbot Pro',
    name: 'Chatbot Pro',
    price: '$49',
    cadence: 'per month',
    audience: 'For advanced STEM & teams',
    limits: 'Maximum throughput & studio models',
    features: [
      'Everything in Chatbot Plus',
      'Access to K2.8 Pro Studio models when billing key enabled',
      'Large multi-document project indexing',
      'Dedicated team export workflows',
    ],
  },
];

export const UpgradePlanPage: React.FC = () => {
  const { user } = useApp();
  const [selectedNotice, setSelectedNotice] = useState<string | null>(null);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 pb-safe-bar sm:pb-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-semibold text-[var(--kimi-text-primary)]">
            Choose your workspace plan
          </h2>
          <p className="mt-1.5 text-sm text-[var(--kimi-text-secondary)]">
            Current plan:{' '}
            <span className="text-[var(--kimi-text-primary)] font-medium">
              {user.subscriptionPlan}
            </span>
          </p>
        </div>

        {selectedNotice && (
          <GlassCard className="p-4 border-[#268AFF]/40 bg-[#268AFF]/10 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#268AFF] shrink-0 mt-0.5" />
            <div className="text-xs text-[var(--kimi-text-primary)] leading-relaxed">
              <p className="font-medium">Payment provider not configured</p>
              <p className="mt-0.5 text-[var(--kimi-text-secondary)]">{selectedNotice}</p>
            </div>
          </GlassCard>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {PLANS.map((plan) => {
            const isCurrent = user.subscriptionPlan === plan.id;
            return (
              <GlassCard
                key={plan.id}
                elevated={plan.id === 'Chatbot Plus'}
                className={`p-6 flex flex-col justify-between gap-6 ${
                  plan.id === 'Chatbot Plus' ? 'border-[#268AFF]/45' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[var(--kimi-text-primary)]">
                      {plan.name}
                    </h3>
                    {isCurrent && (
                      <span className="text-xs font-medium text-[#268AFF]">Current Plan</span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--kimi-text-secondary)] mt-0.5">
                    {plan.audience}
                  </p>

                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold text-[var(--kimi-text-strong)] tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs text-[var(--kimi-text-muted)]">/ {plan.cadence}</span>
                  </div>

                  <p className="mt-2 text-xs text-[var(--kimi-text-secondary)]">{plan.limits}</p>

                  <ul className="mt-5 space-y-2.5 border-t border-[var(--kimi-border-hairline)] pt-4">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-[var(--kimi-text-primary)]"
                      >
                        <Check className="w-3.5 h-3.5 text-[#268AFF] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <GlassButton
                  variant={isCurrent ? 'glass' : 'primary'}
                  size="md"
                  disabled={isCurrent}
                  onClick={() =>
                    setSelectedNotice(
                      `Billing checkout for ${plan.name} (${plan.price}/${plan.cadence}) is not yet connected in this environment. No charges or mock activations were made.`
                    )
                  }
                  className="w-full justify-center"
                >
                  {isCurrent ? 'Active Plan' : `Upgrade to ${plan.name}`}
                </GlassButton>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </div>
  );
};
