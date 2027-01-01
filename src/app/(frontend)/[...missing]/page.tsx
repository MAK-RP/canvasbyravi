/** With no root layout shared with the CMS, unknown addresses need this to show our own 404 page. */
import { notFound } from "next/navigation";

export default function Page() {
  notFound();
}
