import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import MarketingPageShell from '@/components/landing/MarketingPageShell';
import SectionHeader from '@/components/landing/SectionHeader';
import PlanCard from '@/components/landing/PlanCard';
import Faq, { type FaqItem } from '@/components/landing/Faq';
import { listPublicPlans, type PublicPlan } from '@/lib/public-plans';
import { getLandingContent } from '@/lib/landing-content';

export const dynamic = 'force-dynamic';

function intervalText(plan: PublicPlan) {
  if (plan.billing_interval === 'lifetime') return 'one-time';
  if (plan.billing_interval === 'yearly') return 'per year';
  if (plan.billing_interval === 'monthly') return 'per month';
  if (plan.duration_months) return `per ${plan.duration_months} months`;
  return plan.billing_interval;
}

function limitText(value: number | null, singular: string, plural: string) {
  if (value == null) return 'Unlimited';
  return `${value.toLocaleString()} ${value === 1 ? singular : plural}`;
}

function storageText(mb: number | null) {
  if (mb == null) return 'Unlimited';
  const gb = mb / 1024;
  return gb >= 1 ? `${Number(gb.toFixed(gb % 1 ? 1 : 0))} GB` : `${mb} MB`;
}

export default async function PricingPage() {
  const [plans, content] = await Promise.all([listPublicPlans(), getLandingContent()]);
  const maxTrial = plans.reduce((max, plan) => Math.max(max, plan.trial_days), 0);
  const page = content.pages.pricing;

  const faqs: FaqItem[] =
    content.faqs.length > 0
      ? content.faqs
      : [
          {
            question: 'How do plans get activated?',
            answer:
              'Pick a plan, then sign in with your institute account. Activation and billing are managed from the dashboard, so the price you see here is the price on your invoice.',
          },
          {
            question: 'What happens when a limit is reached?',
            answer:
              'Limits are enforced per plan: users, storage, and branches. If you need more, move to a plan with higher limits — the numbers on this page come from the live plan configuration.',
          },
          {
            question: 'Is there a trial?',
            answer: maxTrial
              ? `Yes. Plans include a free trial of up to ${maxTrial} days, so you can run real admissions and attendance before committing.`
              : 'Trial configuration is managed with each plan. Sign in to see the current offer for your institute.',
          },
          {
            question: 'Do prices differ per institute?',
            answer:
              'The plans listed here are the public platform plans. Enterprise arrangements are handled through the dashboard rather than changing the public price list.',
          },
        ];

  return (
    <MarketingPageShell
      title={page.title}
      description={page.description}
      eyebrow={page.eyebrow}
    >
      {plans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center">
          <h2 className="text-lg font-black tracking-tight">No active plans right now</h2>
          <p className="mt-2 text-sm font-medium text-muted-foreground">
            Sign in to configure plans from the dashboard.
          </p>
        </div>
      ) : (
        <>
          <section>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan, index) => (
                <PlanCard key={plan.id} plan={plan} featured={index === 1} />
              ))}
            </div>
            {maxTrial > 0 ? (
              <p className="mt-5 text-center text-xs font-semibold text-muted-foreground">
                Free trial of up to {maxTrial} days on eligible plans. Prices in the plan currency.
              </p>
            ) : null}
          </section>

          <section>
            <SectionHeader
              eyebrow="Compare"
              title="Plan limits at a glance."
              description="Every row reflects the active plan configuration."
            />
            <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-card">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[38rem] text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="px-6 py-4 text-start text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                        Feature
                      </th>
                      {plans.map((plan) => (
                        <th
                          key={plan.id}
                          className="px-4 py-4 text-start text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground"
                        >
                          {plan.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      {
                        label: 'Price',
                        render: (plan: PublicPlan) => (
                          <span className="text-base font-black tabular-nums">
                            {plan.price === 0
                              ? 'Free'
                              : `${plan.price.toLocaleString()} ${plan.currency}`}
                          </span>
                        ),
                      },
                      {
                        label: 'Billing',
                        render: (plan: PublicPlan) => (
                          <span className="text-muted-foreground">{intervalText(plan)}</span>
                        ),
                      },
                      {
                        label: 'Users',
                        render: (plan: PublicPlan) => limitText(plan.max_users, 'user', 'users'),
                      },
                      {
                        label: 'Storage',
                        render: (plan: PublicPlan) => storageText(plan.max_storage_mb),
                      },
                      {
                        label: 'Branches',
                        render: (plan: PublicPlan) =>
                          limitText(plan.max_branches, 'branch', 'branches'),
                      },
                      {
                        label: 'Free trial',
                        render: (plan: PublicPlan) =>
                          plan.trial_days > 0 ? `${plan.trial_days} days` : '—',
                      },
                    ].map((row) => (
                      <tr key={row.label} className="border-b border-border last:border-b-0">
                        <td className="px-6 py-4 font-semibold">{row.label}</td>
                        {plans.map((plan) => (
                          <td key={plan.id} className="px-4 py-4">
                            {row.render(plan)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <Faq
            items={faqs}
            title="Billing questions"
            description="The short version of how activation, limits, and trials work."
          />

          <section className="flex flex-col items-start justify-between gap-6 border-y border-[var(--mkt-line)] py-10 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
                Pick a plan and start today.
              </h2>
              <p className="mt-2 text-sm font-medium leading-[1.55] text-[var(--mkt-ink-muted)]">
                Sign in with your institute account — plans and limits are applied from the
                dashboard.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-[var(--mkt-ink)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mkt-accent-deep)]"
            >
              Go to login
              <ArrowRight size={16} />
            </Link>
          </section>
        </>
      )}
    </MarketingPageShell>
  );
}
