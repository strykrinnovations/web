import styles from "./services.module.css";
import Link from "next/link";

export default function Services() {
  const services = [
    {
      title: "AI Automation",
      icon: "🤖",
      description: "Custom intelligent workflows designed to reduce manual effort, eliminate human error, and accelerate business processes.",
      features: ["Workflow Optimization", "Predictive Task Management", "Automated Reporting"]
    },
    {
      title: "SaaS Development",
      icon: "☁️",
      description: "End-to-end development of scalable, cloud-based software platforms tailored to your specific enterprise requirements.",
      features: ["Multi-tenant Architecture", "Subscription Management", "Cloud Deployment"]
    },
    {
      title: "Web Development",
      icon: "💻",
      description: "Modern, high-performance web applications built with the latest frameworks like Next.js and React.",
      features: ["Responsive Design", "SEO Optimization", "PWA Support"]
    },
    {
      title: "AI Chatbots",
      icon: "💬",
      description: "Intelligent conversational agents utilizing LLMs to provide 24/7 customer support and internal knowledge retrieval.",
      features: ["Context-Aware Responses", "Custom Knowledge Bases", "Omnichannel Integration"]
    },
    {
      title: "Dashboard Systems",
      icon: "📊",
      description: "Interactive analytics dashboards that provide real-time insights into your business metrics and operations.",
      features: ["Data Visualization", "Real-Time Updates", "Custom Metrics"]
    },
    {
      title: "API Integrations",
      icon: "🔌",
      description: "Seamless integration of third-party services and legacy systems to create unified, connected architectures.",
      features: ["REST/GraphQL Support", "Secure Authentication", "High Throughput"]
    }
  ];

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

      <section className={styles.servicesGridSection}>
        <div className="container">
          <div className={styles.grid}>
            {services.map((service, index) => (
              <div key={index} className="card">
                <div className={styles.icon}>{service.icon}</div>
                <h3>{service.title}</h3>
                <p className={styles.description}>{service.description}</p>
                <ul className={styles.featureList}>
                  {service.features.map((feature, i) => (
                    <li key={i}>✓ {feature}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.cta}>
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
