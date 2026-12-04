import { useTranslation } from "react-i18next";
import { SITE_URL } from "@/lib/site";

const FAQ_IDS = ["faq_1", "faq_2", "faq_3", "faq_4", "faq_5", "faq_6", "faq_7", "faq_8"] as const;

export function HomepageStructuredData() {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === "bn";
  const langCode = isBn ? "bn-BD" : "en-US";

  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "Thikana",
        description: t("home.seoDescription"),
        inLanguage: langCode,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/properties?search={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Thikana",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/logo.png`,
        description: t("home.seoDescription"),
        areaServed: {
          "@type": "AdministrativeArea",
          name: "Khulna",
        },
        knowsAbout: [
          "Residential Rental Housing",
          "Student Mess Accommodation",
          "Khulna Rental Housing Market",
          "Tenancy Agreements in Bangladesh",
        ],
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: "Thikana",
        url: `${SITE_URL}/`,
        applicationCategory: "RealEstateApplication",
        inLanguage: langCode,
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: isBn ? "হোম" : "Home",
            item: `${SITE_URL}/`,
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: t("home.seoTitle"),
        description: t("home.seoDescription"),
        breadcrumb: {
          "@id": `${SITE_URL}/#breadcrumb`,
        },
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
        about: [
          {
            "@id": `${SITE_URL}/#organization`,
          },
          {
            "@id": `${SITE_URL}/#app`,
          },
        ],
        inLanguage: langCode,
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        isPartOf: {
          "@id": `${SITE_URL}/#webpage`,
        },
        mainEntity: FAQ_IDS.map((id) => ({
          "@type": "Question",
          name: t(`home.faqItems.${id}.q`),
          acceptedAnswer: {
            "@type": "Answer",
            text: t(`home.faqItems.${id}.a`),
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schemaGraph).replace(/</g, "\\u003c"),
      }}
    />
  );
}
