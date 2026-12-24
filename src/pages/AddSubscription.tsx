import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SubscriptionCard } from '../components/SubscriptionCard'
import {
  SubscriptionForm,
  type SubscriptionFormValues,
} from '../components/SubscriptionForm'
import { useSubscriptions } from '../context/SubscriptionContext'
import type { Subscription } from '../types/subscription'
import {
  daysFromToday,
  formatINR,
  getAnnualEquivalent,
  getMonthlyEquivalent,
} from '../utils/format'

const INITIAL_PREVIEW: SubscriptionFormValues = {
  name: '',
  cost: '',
  billingCycle: 'monthly',
  category: 'AI Tools',
  nextRenewalDate: daysFromToday(14),
  status: 'active',
  description: '',
}

export function AddSubscription() {
  const { addSubscription } = useSubscriptions()
  const [previewValues, setPreviewValues] =
    useState<SubscriptionFormValues>(INITIAL_PREVIEW)

  const parsedCost = Number(previewValues.cost)
  const safeCost = Number.isFinite(parsedCost) && parsedCost > 0 ? parsedCost : 0

  const previewSubscription: Subscription = {
    id: 'preview-entry',
    name: previewValues.name.trim() || 'Figma Professional',
    cost: safeCost,
    billingCycle: previewValues.billingCycle,
    category: previewValues.category,
    nextRenewalDate: previewValues.nextRenewalDate,
    status: previewValues.status,
    description:
      previewValues.description.trim() ||
      'Live preview updates as you complete the ledger entry.',
  }

  const monthlyImpact = getMonthlyEquivalent(safeCost, previewValues.billingCycle)
  const annualImpact = getAnnualEquivalent(safeCost, previewValues.billingCycle)

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Back Link & Header */}
      <div className="border-b border-rule pb-7">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] text-stone uppercase transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Back to Ledger</span>
        </Link>

        <h1 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.015em] text-ink sm:text-[42px]">
          Record a new <span className="italic text-stone">subscription.</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm text-stone">
          Add recurring SaaS, domain, cloud, or student tool costs in INR. New
          entries are validated by the API and saved to your account ledger.
        </p>
      </div>

      {/* Split Layout */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Form Panel */}
        <section
          aria-label="New subscription form"
          className="rounded-sm border border-rule bg-surface p-6 sm:p-8 lg:col-span-7"
        >
          <div className="mb-6 flex items-center justify-between border-b border-rule pb-3">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-ink uppercase">
              Entry Specification
            </span>
            <span className="font-mono text-[10px] tracking-[0.1em] text-stone uppercase">
              INR · Zod Validated
            </span>
          </div>

          <SubscriptionForm
            onSubmit={addSubscription}
            onValuesChange={setPreviewValues}
            initialValues={INITIAL_PREVIEW}
          />
        </section>

        {/* Live Preview Panel */}
        <aside
          aria-label="Live card preview"
          className="space-y-5 lg:sticky lg:top-24 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-rule pb-2.5">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-ink uppercase">
              Live Ledger Preview
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] text-emerald uppercase">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald"
                aria-hidden="true"
              />
              Synced
            </span>
          </div>

          <SubscriptionCard subscription={previewSubscription} preview />

          {/* Normalized Impact Breakdown */}
          <div className="rounded-sm border border-rule bg-surface-subtle p-5">
            <p className="font-mono text-[10px] tracking-[0.12em] text-stone uppercase">
              Projected Ledger Impact
            </p>
            <dl className="mt-3 divide-y divide-rule text-xs">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-stone">Monthly equivalent</dt>
                <dd className="font-mono font-medium text-ink tabular-nums">
                  {formatINR(monthlyImpact)}/mo
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-stone">Annual commitment</dt>
                <dd className="font-mono font-medium text-ink tabular-nums">
                  {formatINR(annualImpact)}/yr
                </dd>
              </div>
              <div className="flex items-center justify-between pt-2.5">
                <dt className="text-stone">Alert threshold</dt>
                <dd className="font-mono text-vermilion">≤ 7 days pre-renewal</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  )
}
