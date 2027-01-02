import type { Topic, TopicSlug } from "./types";

export const TOPICS: Topic[] = [
  {
    slug: "finance-investing",
    name: "Finance & Investing",
    line: "Budgets, loans, balance sheets and how the share market works. No tips.",
    description: "Plain-language articles on personal finance, balance sheets and how investing works. Education only, with no tips or recommendations.",
  },
  {
    slug: "governance-risk",
    name: "Governance & Risk Management",
    line: "How good organisations are run, who checks, and what could go wrong.",
    description: "Governance, risk and good management explained simply: how organisations decide, who checks, and how to plan for trouble.",
  },
  {
    slug: "fraud-information-security",
    name: "Fraud & Information Security",
    line: "Scams, passwords and OTPs, explained for people who just want to stay safe.",
    description: "How fraud works and how to stay safe: spotting scams, protecting accounts and keeping data secure.",
  },
  {
    slug: "philosophy-spirituality",
    name: "Philosophy & Spirituality",
    line: "Old questions and quiet practices for a mind that has too many tabs open.",
    description: "Reflections on philosophy, stillness, gratitude and everyday spiritual practice.",
  },
  {
    slug: "yoga-fitness",
    name: "Yoga & Fitness",
    line: "Small, steady ways to look after the body you live in.",
    description: "Articles on yoga, movement and simple habits that keep body and mind steady.",
  },
  {
    slug: "learning-personal-growth",
    name: "Learning & Personal Growth",
    line: "What work, family and a few wrong turns have to teach.",
    description: "Lessons on learning, work, family, failure and starting again.",
  },
];

export function getTopic(slug: TopicSlug): Topic {
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) throw new Error(`Unknown topic: ${slug}`);
  return topic;
}
