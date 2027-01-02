/** Types of writing under Blogs, types of contribution in Friend Circle, and formats under Audios & Videos. The owners' own lists. */
export const WRITING_TYPES = [
  { slug: "articles-analysis", name: "Articles & Analysis" },
  { slug: "knowledge-learning", name: "Knowledge & Learning" },
  { slug: "notes-reflections", name: "Notes & Reflections" },
  { slug: "book-learnings", name: "Book Learnings" },
  { slug: "ideas-observations", name: "Ideas & Observations" },
  { slug: "research-studies", name: "Research & Studies" },
] as const;

export const CONTRIBUTION_TYPES = [
  { slug: "guest-contributions", name: "Guest Contributions" },
  { slug: "shared-perspectives", name: "Shared Perspectives" },
  { slug: "knowledge-learning", name: "Knowledge & Learning" },
  { slug: "experiences-reflections", name: "Experiences & Reflections" },
  { slug: "conversations-interviews", name: "Conversations & Interviews" },
  { slug: "collaborations", name: "Collaborations" },
  { slug: "research-projects", name: "Research & Projects" },
] as const;

export const PIECE_FORMATS = [
  { slug: "text", name: "Written" },
  { slug: "audio", name: "Audio" },
  { slug: "video", name: "Video" },
] as const;

export const MEDIA = [
  { slug: "audio", name: "Audio" },
  { slug: "video", name: "Video" },
  { slug: "podcast", name: "Podcast" },
] as const;

export const LANGUAGES = [
  { slug: "en", name: "English" },
  { slug: "hi", name: "हिन्दी (Hindi)" },
] as const;

export type PieceType = (typeof WRITING_TYPES)[number]["slug"] | (typeof CONTRIBUTION_TYPES)[number]["slug"];
export type PieceFormat = (typeof PIECE_FORMATS)[number]["slug"];
export type Medium = (typeof MEDIA)[number]["slug"];

export const typeName = (type: PieceType) => [...WRITING_TYPES, ...CONTRIBUTION_TYPES].find((t) => t.slug === type)!.name;
