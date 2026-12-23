import { StructuredData } from "@/components/StructuredData";
import { faqs } from "@/content/site";
import { HomeClient } from "./home-client";

const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Vertilo",
      url: "https://vertilo.tech/",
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

