import { JsonLd } from "@/components/json-ld";
import { pageMeta, person } from "@/lib/seo";
import { AboutView } from "@/views/pages";

export const metadata = pageMeta("About Ravi Pant", "CA Ravi Pant is a content creator, generalist and lifelong learner with 22 years in finance, risk, information security and fraud investigation.", "/about");

export default function Page() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: person }} />
      <AboutView />
    </>
  );
}
