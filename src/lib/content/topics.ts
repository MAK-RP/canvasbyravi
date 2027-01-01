import type { Topic, TopicSlug } from "./types";

export const TOPICS: Topic[] = [
  {
    slug: "finance",
    name: "Finance",
    line: "Budgets, loans, balance sheets and the money habits that hold up in a bad year.",
    description: "Plain-language articles on personal finance, budgeting, loans and reading financial statements.",
  },
  {
    slug: "markets",
    name: "Markets",
    line: "How the share market works, and how to keep your head when it moves.",
    description: "Share market education: how markets work, risk, patience and common mistakes. No tips or recommendations.",
  },
  {
    slug: "security",
    name: "Information security",
    line: "Scams, passwords and OTPs, explained for people who just want to stay safe.",
    description: "Practical information security: spotting scams, protecting accounts and keeping family data safe.",
  },
  {
    slug: "spirituality",
    name: "Spirituality",
    line: "Small, steady practices for a mind that has too many tabs open.",
    description: "Reflections on attention, stillness, gratitude and everyday spiritual practice.",
  },
  {
    slug: "life",
    name: "Life lessons",
    line: "What work, family and a few wrong turns have to teach.",
    description: "Anecdotes and lessons on work, family, failure and starting again.",
  },
];

export function getTopic(slug: TopicSlug): Topic {
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) throw new Error(`Unknown topic: ${slug}`);
  return topic;
}
