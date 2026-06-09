import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.home}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroContainer}`}>
          <div className={`${styles.heroContent} animate-fade-in`}>
            <span className={styles.badge}>Next-Gen AI Startup</span>
            <h1 className={styles.title}>
              Building Intelligent Technology for the <span className="text-gradient">Future</span>
            </h1>
            <p className={styles.subtitle}>
              Strykr Innovations creates AI-powered software and automation solutions designed to simplify business operations and empower modern digital transformation.
            </p>
            <div className={styles.heroActions}>
              <Link href="/contact" className="btn btn-primary">Start Your Project</Link>
              <Link href="/join-us" className="btn btn-secondary">Join Our Team</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className={styles.stats}>
        <div className={`container ${styles.statsGrid}`}>
          <div className={styles.statCard}>
            <h3>100%</h3>
            <p>Automation Potential</p>
          </div>
          <div className={styles.statCard}>
            <h3>24/7</h3>
            <p>AI Support Operations</p>
          </div>
          <div className={styles.statCard}>
            <h3>10x</h3>
            <p>Faster Workflows</p>
          </div>
          <div className={styles.statCard}>
            <h3>0</h3>
            <p>Code Required</p>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className={styles.services}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Intelligent Solutions</h2>
            <p>We build tools that define the future of business operations.</p>
          </div>
          <div className={styles.servicesGrid}>
            <div className="card">
              <div className={styles.cardIcon}>🧠</div>
              <h3>AI Automation</h3>
              <p>Custom workflows powered by machine learning to reduce manual tasks and optimize productivity.</p>
            </div>
            <div className="card">
              <div className={styles.cardIcon}>☁️</div>
              <h3>SaaS Platforms</h3>
              <p>Scalable cloud-based software tailored for modern enterprise and startup needs.</p>
            </div>
            <div className="card">
              <div className={styles.cardIcon}>💬</div>
              <h3>AI Chatbots</h3>
              <p>Intelligent conversational agents that handle customer support and complex document parsing.</p>
            </div>
          </div>
          <div className={styles.centerAction}>
            <Link href="/services" className="btn btn-secondary">View All Services</Link>
          </div>
        </div>
      </section>

      {/* Technology Showcase */}
      <section className={styles.technology}>
        <div className="container">
          <div className={styles.techContainer}>
            <div className={styles.techContent}>
              <h2>Powered by Leading AI Models</h2>
              <p>Our architecture utilizes state-of-the-art machine learning algorithms and robust cloud infrastructure to deliver seamless, real-time performance.</p>
              <ul className={styles.techList}>
                <li>✔ Custom Large Language Models</li>
                <li>✔ Secure API Integrations</li>
                <li>✔ Scalable Microservices</li>
              </ul>
              <Link href="/technology" className="btn btn-primary">See Our Stack</Link>
            </div>
            <div className={styles.techVisual}>
              <div className={styles.abstractShape}></div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Work With Us Section */}
      <section className={styles.workWithUs}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Work With Us</h2>
            <p>Collaborate with Strykr Innovations to bring your ideas to life.</p>
          </div>
          <div className={styles.servicesGrid}>
            <div className="card">
              <div className={styles.cardIcon}>🚀</div>
              <h3>Startups</h3>
              <p>Launch your MVP faster with our AI-driven development workflows.</p>
            </div>
            <div className="card">
              <div className={styles.cardIcon}>🏢</div>
              <h3>Enterprises</h3>
              <p>Scale your operations with custom automation and intelligent platforms.</p>
            </div>
            <div className="card">
              <div className={styles.cardIcon}>🤝</div>
              <h3>Partnerships</h3>
              <p>Join forces with our student-led team for mutual growth and innovation.</p>
            </div>
          </div>
          <div className={styles.centerAction}>
            <Link href="/contact" className="btn btn-secondary">Contact Team Strykr</Link>
          </div>
        </div>
      </section>

      {/* Careers at Strykr Section */}
      <section className={styles.careersSection}>
        <div className={`container ${styles.careersContainer}`}>
          <div className={styles.careersContent}>
            <h2>Careers at Strykr</h2>
            <p>We are always looking for passionate innovators, developers, and designers to join our growing student-led team.</p>
            <ul className={styles.careersList}>
              <li>✓ Real-World Startup Experience</li>
              <li>✓ Flexible Remote Collaboration</li>
              <li>✓ Hands-on AI Projects</li>
            </ul>
            <Link href="/join-us" className="btn btn-primary">Explore Opportunities</Link>
          </div>
          <div className={styles.careersVisual}>
            <div className={styles.abstractShape}></div>
          </div>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className={styles.cta}>
        <div className={`container ${styles.ctaContainer}`}>
          <h2>Ready to Transform Your Business?</h2>
          <p>Join the waitlist for our upcoming AI platforms and stay updated.</p>
          <form className={styles.newsletterForm}>
            <input type="email" placeholder="Enter your email address" className={styles.input} required />
            <button type="button" className="btn btn-primary">Subscribe</button>
          </form>
        </div>
      </section>
    </div>
  );
}
