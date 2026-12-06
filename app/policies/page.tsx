import type { Metadata } from "next";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import PolicyNavigation from "./PolicyNavigation";

export const metadata: Metadata = {
  title: { absolute: "Policies & FAQs | JFLKicks" },
  description: "Find answers about local pickup, tracked shipping, returns, authenticity, condition, and holds at JFLKicks.",
};

const policies = [
  {
    id: "pickup",
    label: "Pickup",
    title: "Local pickup",
    summary: "We coordinate local meetups around the GTA.",
    detail: "We’ll confirm the time and place with you before meeting.",
  },
  {
    id: "shipping",
    label: "Shipping",
    title: "Tracked shipping",
    summary: "Every package ships with a tracking number.",
    detail: "We confirm the shipping cost and expected timeline before payment. Delivery times vary by carrier and location.",
  },
  {
    id: "returns",
    label: "Returns",
    title: "Returns & exchanges",
    summary: "All sales are final unless the listing says otherwise.",
    detail: "Please review the photos and ask about condition before buying. If you receive the wrong item or find a major undisclosed flaw, contact us promptly so we can help.",
  },
  {
    id: "authenticity",
    label: "Authenticity & condition",
    title: "Authenticity & condition",
    summary: "Every item we sell is guaranteed authentic.",
    detail: "Listing photos show the actual item and its condition. Pre-owned pairs may show wear. Ask for a closer look at creases, outsole wear, discoloration, or box condition before buying.",
  },
  {
    id: "pricing",
    label: "Pricing & holds",
    title: "Pricing & holds",
    summary: "Prices reflect condition, market value, and availability.",
    detail: "Holds aren’t guaranteed. Depending on the item, we may ask for a deposit or a firm pickup time.",
  },
];

const questions = [
  { question: "Do you ship?", answer: "Yes. Shipping includes tracking, and we confirm the cost and expected timeline before payment." },
  { question: "Where can I pick up my order?", answer: "We arrange local meetups around the GTA and confirm the exact location and time with you when you inquire." },
  { question: "Do you offer returns?", answer: "Sales are final unless the listing says otherwise. If you receive the wrong item or find a major undisclosed flaw, please get in touch promptly." },
  { question: "Are your sneakers authentic?", answer: "Yes. All items are guaranteed authentic. Message us if you’d like additional photos or verification details before buying." },
  { question: "How can I check an item’s condition?", answer: "The listing shows photos of the actual item. Ask for extra photos if you want to see a particular detail, such as outsole wear, creases, or the box." },
  { question: "Can you hold an item for me?", answer: "Holds depend on the item and may require a deposit or a firm pickup time. Message us to check." },
];

const policyLinks = [...policies.map(({ id, label }) => ({ id, label })), { id: "faq", label: "FAQs" }];

export default function PoliciesPage() {
  return (
    <div className="editorial-page">
      <header className="policy-hero border-b border-white/10">
        <div className="editorial-shell py-12 sm:py-16 lg:py-20">
          <h1 className="editorial-title">Policies & FAQs</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Find out how pickup, shipping, and returns work before you buy.
          </p>
        </div>
      </header>

      <div className="editorial-shell grid items-start gap-7 pb-16 pt-5 sm:gap-10 sm:pb-24 sm:pt-8 lg:grid-cols-[15rem_minmax(0,48rem)] lg:gap-14 lg:pt-12">
        <PolicyNavigation links={policyLinks} />
        <div className="min-w-0">
          {policies.map(({ id, title, summary, detail }) => (
            <section key={id} id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="scroll-mt-8 border-b border-white/10 py-7 first:pt-0 sm:py-9">
              <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
              <p className="mt-3 text-base font-medium text-zinc-100 sm:text-lg">{summary}</p>
              <p className="mt-2 max-w-prose leading-relaxed text-zinc-300">{detail}</p>
            </section>
          ))}

          <section id="faq" tabIndex={-1} aria-labelledby="faq-title" className="scroll-mt-8 pt-10 sm:pt-14">
            <h2 id="faq-title" className="editorial-heading">FAQs</h2>
            <div className="mt-5 border-t border-white/10">
              {questions.map(({ question, answer }) => (
                <details key={question} className="policy-faq border-b border-white/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-semibold hover:text-[var(--store-accent)] sm:text-lg">
                    {question}
                    <ChevronDown size={19} className="policy-faq-chevron shrink-0 text-[var(--store-accent)]" aria-hidden="true" />
                  </summary>
                  <p className="max-w-prose pb-5 pr-7 leading-relaxed text-zinc-300">{answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section aria-labelledby="policy-contact-title" className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-white/10 bg-[#171915] p-5 sm:mt-14 sm:p-7">
            <h2 id="policy-contact-title" className="text-xl font-semibold tracking-tight sm:text-2xl">Still have a question?</h2>
            <a href="https://instagram.com/jflkicks" className="editorial-button">
              Message us on Instagram <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
