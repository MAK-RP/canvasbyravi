import { JsonLd } from "@/components/json-ld";
import { pageMeta, person } from "@/lib/seo";
import { AboutView } from "@/views/pages";

export const metadata = pageMeta("About Ravi Pant", "CA Ravi Pant has spent over 22 years in finance, audit, fraud investigation and information security. Read his story and qualifications.", "/about");

export default function Page() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: person }} />
      <AboutView />
    </>
  );
}
