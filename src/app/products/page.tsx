import styles from "./products.module.css";
import type { Metadata } from "next";
import ProductsShowcase from "@/components/ProductsShowcase";
import ProjectWaitlistForm from "@/components/ProjectWaitlistForm";
import { getPublicProjects } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: "Projects & Products",
  description:
    "Discover the next generation of SaaS platforms currently under development at Strykr Innovations, including Strykr AI Assistant, DocuMind Chatbot, and FlowSight Analytics.",
  path: "/products",
});

export default async function Products() {
  const { items: projects } = await getPublicProjects();

  return (
    <div className={styles.productsPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Our Products</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            Discover the next generation of SaaS platforms currently under development at Strykr Innovations.
          </p>
        </div>
      </section>

      <section className={styles.productsSection}>
        <div className="container">
          <ProductsShowcase projects={projects} />

          <div id="project-waitlist" className={styles.waitlistSection}>
            <div className="text-center" style={{ marginBottom: "2rem" }}>
              <h2>Join a Project Waitlist</h2>
              <p>
                Register your interest to receive early access updates for our upcoming and ongoing platforms.
              </p>
            </div>
            <div style={{ maxWidth: "780px", margin: "0 auto" }}>
              <ProjectWaitlistForm projects={projects} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
