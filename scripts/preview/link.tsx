import type { AnchorHTMLAttributes } from "react";

/** "/articles/some-slug" becomes "#articles--some-slug", because a single file has no real addresses. */
export const toHash = (href: string) => `#${href.replace(/^\//, "").replaceAll("/", "--") || "home"}`;

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean };
export default function Link({ href, prefetch: _prefetch, ...rest }: Props) {
  return <a href={href.startsWith("/") ? toHash(href) : href} {...rest} />;
}
