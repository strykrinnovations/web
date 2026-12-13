import styles from "./services.module.css";
import Link from "next/link";
import type { Metadata } from "next";
import TiltSurface from "@/components/TiltSurface";
import { getPublicServices } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: "Services",
  description:
    "Explore Strykr Innovations services: AI Automation, SaaS Development, Web Development, AI Chatbots, Dashboard Systems, and API Integrations.",
  path: "/services",
});

export default async function Services() {
  const { items: services } = await getPublicServices();

  return (
    <div className={styles.servicesPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Our Services</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            Comprehensive technology solutions designed to empower your digital transformation journey.
          </p>
        </div>
      </section>

      <section className={styles.servicesGridSection} data-reveal="true">
        <div className="container">
          <div className={styles.grid}>
            {services.map((service) => (
              <TiltSurface key={service.id} className="card" reveal>
                <div className={styles.icon} aria-hidden="true">{service.icon}</div>
                <h3>{service.title}</h3>
                <p className={styles.description}>{service.description}</p>
                {service.pricing_note && (
                  <p style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--color-accent-blue-hover)", marginBottom: "1rem" }}>
                    {service.pricing_note}
                  </p>
                )}
                <ul className={styles.featureList}>
                  {service.features.map((feature, i) => (
                    <li key={i}>✓ {feature}</li>
                  ))}
                </ul>
              </TiltSurface>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.cta} data-reveal="true">
        <div className="container text-center">
          <h2>Ready to get started?</h2>
          <p style={{ maxWidth: "600px", margin: "0 auto 2rem" }}>
            Contact our team today to discuss how our solutions can be tailored to meet your specific needs.
          </p>
          <Link href="/contact" className="btn btn-primary">Schedule a Consultation</Link>
        </div>
      </section>
    </div>
  );
}
