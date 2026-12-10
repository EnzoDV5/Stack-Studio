import type { Faq, FaqCategory } from '@/types'

export const faqs: Faq[] = [
  {
    id: 'who',
    category: 'general',
    question: 'Who will I actually be working with?', // COPY:
    answer:
      'Enzo and Armand, the two people who started Stack. We’re involved in every project, from the first call to launch and beyond, so you always know who is looking after your work.', // COPY:
  },
  {
    id: 'where',
    category: 'general',
    question: 'Do you only work with clients in Gauteng?', // COPY:
    answer:
      'We’re based in Centurion and love meeting in person, but we work with clients across South Africa remotely.', // COPY:
  },
  {
    id: 'takeover',
    category: 'services',
    question: 'Can you take over a site or app someone else built?', // COPY:
    answer:
      'Yes. We start with a technical audit, fix anything critical, move it somewhere safe and then look after it on a Care or Managed plan. A website audit fee is credited against a takeover signed within 30 days.', // COPY:
  },
  {
    id: 'templates',
    category: 'services',
    question: 'Do you use templates or page builders?', // COPY:
    answer:
      'No. Every website is designed from scratch around your brand and built with modern, fast code. You still get an easy way to edit the content that changes.', // COPY:
  },
  {
    id: 'design-only',
    category: 'services',
    question: 'We have our own developers. Can you just do the design?', // COPY:
    answer:
      'Yes. We can design your website or app, from user flows and wireframes to a finished UI and design system in Figma, and hand it over ready to build. If you want, we also build the front-end and your developers connect it to their back-end.', // COPY:
  },
  {
    id: 'seo-speed',
    category: 'services',
    question: 'Will my site be fast and show up on Google?', // COPY:
    answer:
      'Every site we build is made to load fast and is set up for search from launch: clean, semantic code, page titles and descriptions, a sitemap, Google Search Console and Analytics. Already have a site that’s slow or hard to find? We can audit it and fix the speed and SEO problems.', // COPY:
  },
  {
    id: 'ai',
    category: 'services',
    question: 'Can you build a complete AI system?', // COPY:
    answer:
      'Yes. We build complete AI apps and systems around your data, users and workflows, including the interface, backend, integrations and quality checks. We can also add focused AI features to existing software. AI/API usage is scoped and billed separately.', // COPY:
  },
  {
    id: 'minimum',
    category: 'plans',
    question: 'Is there a minimum term on monthly plans?', // COPY:
    answer:
      'Yes: three months, billed monthly in advance. After that you can stay month to month. Paying annually gets you 12 months for the price of 11.', // COPY:
  },
  {
    id: 'rollover',
    category: 'plans',
    question: 'Do unused changes or hours roll over?', // COPY:
    answer:
      'Managed Software’s three change requests reset each month. Unused Partner hours roll over once, then expire. Support runs during business hours (SAST).', // COPY:
  },
  {
    id: 'third-party',
    category: 'plans',
    question: 'What about hosting, cloud and AI costs?', // COPY:
    answer:
      'Website Care includes one website; Managed Software includes one website and one standard app. Both include a standard domain. Partner hours exclude hosting and domains; we quote those separately. Extra cloud capacity, AI/API usage, email and SMS are agreed first and billed at cost.', // COPY:
  },
  {
    id: 'vat',
    category: 'plans',
    question: 'Do your prices include VAT?', // COPY:
    answer: 'Prices exclude VAT where applicable.', // COPY: confirm VAT status
  },
  {
    id: 'timeline',
    category: 'process',
    question: 'How long does a website take?', // COPY:
    answer:
      'It depends on the project. A focused business website often takes a few weeks, smaller sites can be quicker, and immersive, e-commerce and app builds take longer. We agree the timeline in your quote, and the biggest factor is how quickly content and feedback come together.', // COPY:
  },
  {
    id: 'discovery',
    category: 'process',
    question: 'Why do larger builds start with Discovery?', // COPY:
    answer:
      'Software is only as good as its plan. Discovery & Scoping maps users, features, data and integrations into a buildable plan and a real estimate. It’s required before larger software builds.', // COPY:
  },
  {
    id: 'payment',
    category: 'process',
    question: 'How do payments work?', // COPY:
    answer:
      'Smaller projects: 50% to start, 30% at the design/development milestone and 20% before launch. Larger projects: 30% to start, 30% at core system, 30% at feature complete and 10% at deployment.', // COPY:
  },
  {
    id: 'ownership',
    category: 'process',
    question: 'Who owns the website or software?', // COPY:
    answer:
      'You do. Intellectual property transfers to you on final payment, and you can move it anywhere you like.', // COPY:
  },
  {
    id: 'warranty',
    category: 'process',
    question: 'What if something breaks after launch?', // COPY:
    answer:
      'Every new build includes a 30-day launch warranty: we fix bugs in what we built, free. New features aren’t included; those are quoted separately or covered by retainer hours.', // COPY:
  },
  {
    id: 'after',
    category: 'process',
    question: 'What happens after launch?', // COPY:
    answer:
      'You get a handover session and the 30-day launch warranty. After that, a Care or Managed plan keeps things updated and monitored, or you can call on us when you need us.', // COPY:
  },
]

export function faqsFor(...categories: FaqCategory[]): Faq[] {
  return faqs.filter((f) => categories.includes(f.category))
}
