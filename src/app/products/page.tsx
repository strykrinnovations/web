import styles from "./products.module.css";
import Link from "next/link";

export default function Products() {
  const products = [
    {
      name: "Strykr AI Assistant",
      status: "In Development",
      description: "A comprehensive business assistant capable of scheduling, email drafting, and data retrieval.",
      features: ["Natural Language Processing", "Calendar Integration", "Automated Drafting"]
    },
    {
      name: "DocuMind Chatbot",
      status: "Coming Soon",
      description: "Upload large PDFs or enterprise documents and instantly interact, summarize, and extract data.",
      features: ["Instant Summarization", "Vector Search", "Secure Storage"]
    },
    {
      name: "FlowSight Analytics",
      status: "Planning Phase",
      description: "Real-time visual dashboards powered by predictive analytics to forecast business trends.",
      features: ["Predictive Modeling", "Custom Reports", "Real-Time Sync"]
    }
  ];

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
          <div className={styles.productsList}>
            {products.map((product, index) => (
              <div key={index} className={styles.productCard}>
                <div className={styles.productInfo}>
                  <span className={styles.statusBadge}>{product.status}</span>
                  <h2>{product.name}</h2>
                  <p className={styles.description}>{product.description}</p>
                  <ul className={styles.featureList}>
                    {product.features.map((feature, i) => (
                      <li key={i}>✓ {feature}</li>
                    ))}
                  </ul>
                  <div className={styles.actions}>
                    <button className="btn btn-primary" disabled>Join Waitlist</button>
                    <Link href="/contact" className="btn btn-secondary">Learn More</Link>
                  </div>
                </div>
                <div className={styles.productPreview}>
                  <div className={styles.dashboardMockup}>
                    <div className={styles.mockupHeader}>
                      <span className={styles.dot}></span>
                      <span className={styles.dot}></span>
                      <span className={styles.dot}></span>
                    </div>
                    <div className={styles.mockupBody}>
                      <div className={styles.mockupLine}></div>
                      <div className={styles.mockupBlock}></div>
                      <div className={styles.mockupLine} style={{ width: "60%" }}></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
