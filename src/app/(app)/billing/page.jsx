'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';
import PageHeader from '@/components/Common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PRICING_PLANS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import api from '@/services/api';

const PLAN_LABELS = { free: 'Free', pro: 'Pro', enterprise: 'Enterprise' };

function BillingPageContent() {
  const [subscription, setSubscription] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [upgrading, setUpgrading] = useState(null); // plan name being processed
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const searchParams = useSearchParams();

  // Handle Stripe redirect callbacks
  useEffect(() => {
    if (searchParams.get('success') === '1') {
      setSuccessMsg('Payment successful! Your plan has been upgraded.');
    } else if (searchParams.get('cancelled') === '1') {
      setError('Payment was cancelled. You have not been charged.');
    }
  }, [searchParams]);

  // Load current subscription status
  useEffect(() => {
    api
      .get('/billing/subscriptions/status/')
      .then((data) => setSubscription(data))
      .catch(() => setSubscription({ plan: 'free', active: false, interviews_remaining: 0, interview_limit: 1 }))
      .finally(() => setLoadingPlan(false));
  }, []);

  const handleUpgrade = async (plan) => {
    const planKey = plan.name.toLowerCase();

    if (planKey === 'free') return; // already on free or downgrade not supported here
    if (planKey === 'enterprise') {
      window.location.href = 'mailto:sales@aimockinterview.com?subject=Enterprise Plan Inquiry';
      return;
    }

    setUpgrading(planKey);
    setError(null);

    try {
      // Request a Stripe Checkout payment link from the backend
      const result = await api.post('/billing/subscriptions/payment_link/', { plan: planKey });
      if (result.payment_url) {
        window.location.href = result.payment_url;
      } else {
        setError('Could not generate payment link. Please try again.');
      }
    } catch (err) {
      const msg = err.error || err.detail || '';
      if (msg.toLowerCase().includes('stripe') || msg.toLowerCase().includes('price')) {
        setError(
          'Stripe is not configured yet. Add your STRIPE_API_KEY and STRIPE_PRICE_PRO to the backend .env file.'
        );
      } else {
        setError(msg || 'Payment failed. Please try again.');
      }
    } finally {
      setUpgrading(null);
    }
  };

  const currentPlan = subscription?.plan || 'free';
  const interviewsUsed = (subscription?.interview_limit || 1) - (subscription?.interviews_remaining || 0);
  const interviewLimit = subscription?.interview_limit || 1;

  return (
    <div>
      <PageHeader title="Billing" description="Manage your subscription and usage" />

      {/* Current plan card */}
      <Card className="mb-8 max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Current plan</CardTitle>
              <CardDescription>
                {loadingPlan ? 'Loading…' : `You are on the ${PLAN_LABELS[currentPlan] || 'Free'} plan`}
              </CardDescription>
            </div>
            {!loadingPlan && (
              <Badge variant={currentPlan === 'pro' ? 'default' : 'secondary'}>
                {PLAN_LABELS[currentPlan] || 'Free'}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loadingPlan ? (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                {interviewsUsed} of {interviewLimit} interview{interviewLimit !== 1 ? 's' : ''} used this month
              </p>
              {currentPlan === 'free' && (
                <Button onClick={() => handleUpgrade({ name: 'Pro' })} disabled={upgrading === 'pro'}>
                  {upgrading === 'pro' && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Upgrade to Pro
                </Button>
              )}
              {currentPlan === 'pro' && (
                <p className="text-sm text-success font-medium">✓ Pro plan active</p>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {successMsg && (
        <div className="mb-6 max-w-2xl rounded-xl border border-success/40 bg-success/10 px-4 py-3 text-sm text-success">
          {successMsg}
        </div>
      )}

      {error && (
        <div className="mb-6 max-w-2xl rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Pricing plans */}
      <h2 className="text-lg font-semibold mb-4">Available plans</h2>
      <div className="grid gap-6 md:grid-cols-3">
        {PRICING_PLANS.map((plan) => {
          const planKey = plan.name.toLowerCase();
          const isCurrent = planKey === currentPlan;
          const isLoading = upgrading === planKey;

          return (
            <Card
              key={plan.name}
              className={cn(plan.highlighted && 'border-accent shadow-glow ring-1 ring-accent/30')}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  {isCurrent && <Badge variant="outline">Current</Badge>}
                </div>
                <p className="text-2xl font-bold">
                  {plan.price}
                  <span className="text-sm font-normal text-muted-foreground">{plan.period}</span>
                </p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-success flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={plan.highlighted ? 'default' : 'outline'}
                  disabled={isCurrent || isLoading || loadingPlan}
                  onClick={() => handleUpgrade(plan)}
                >
                  {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  {isCurrent ? 'Current plan' : plan.cta}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={null}>
      <BillingPageContent />
    </Suspense>
  );
}
