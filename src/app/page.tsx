import { StructuredData } from "@/components/StructuredData";
import { faqs } from "@/content/site";
import { SITE_URL } from "@/lib/site-url";
import { HomeClient } from "./home-client";

const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Vertilo",
      url: `${SITE_URL}/`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, iOS, Android",
      description: "Office GSM calling and sales CRM with live coaching, meetings and AI.",
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map(([name, text]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
    },
  ],
});

export default function HomePage() {
  return (
    <>
      <StructuredData json={jsonLd} />
      <HomeClient />
    </>
  );
}

