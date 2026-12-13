import Link from "next/link";
import type { Metadata } from "next";
import styles from "./page.module.css";
import WaitlistForm from "@/components/WaitlistForm";
import TiltSurface from "@/components/TiltSurface";
import { getPublicAnnouncements } from "@/lib/content";
import { createPageMetadata, DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default async function Home() {
  const { items: announcements } = await getPublicAnnouncements();
  const latestUpdates = announcements.slice(0, 3);
  return (
    <div className={styles.home}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroGridBackdrop} aria-hidden="true" />
        <div className={`container ${styles.heroContainer}`}>
          <TiltSurface
            className={`${styles.heroStage} animate-fade-in`}
            maxTiltDeg={2.5}
            liftPx={3}
          >
            <div className={styles.heroContent}>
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
          </TiltSurface>
        </div>
      </section>

      {/* Statistics Section */}
      <section className={styles.stats} data-reveal="true">
        <div className={`container ${styles.statsGrid}`}>
          <TiltSurface className={styles.statCard} maxTiltDeg={3.5} liftPx={3}>
            <h3>100%</h3>
            <p>Automation Potential</p>
          </TiltSurface>
          <TiltSurface className={styles.statCard} maxTiltDeg={3.5} liftPx={3}>
            <h3>24/7</h3>
            <p>AI Support Operations</p>
          </TiltSurface>
          <TiltSurface className={styles.statCard} maxTiltDeg={3.5} liftPx={3}>
            <h3>10x</h3>
            <p>Faster Workflows</p>
          </TiltSurface>
          <TiltSurface className={styles.statCard} maxTiltDeg={3.5} liftPx={3}>
            <h3>0</h3>
            <p>Code Required</p>
          </TiltSurface>
        </div>
      </section>

      {/* Services Overview */}
      <section className={styles.services} data-reveal="true">
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Intelligent Solutions</h2>
            <p>We build tools that define the future of business operations.</p>
          </div>
          <div className={styles.servicesGrid}>
            <TiltSurface className="card" reveal>
              <div className={styles.cardIcon} aria-hidden="true">🧠</div>
              <h3>AI Automation</h3>
              <p>Custom workflows powered by machine learning to reduce manual tasks and optimize productivity.</p>
            </TiltSurface>
            <TiltSurface className="card" reveal>
              <div className={styles.cardIcon} aria-hidden="true">☁️</div>
              <h3>SaaS Platforms</h3>
              <p>Scalable cloud-based software tailored for modern enterprise and startup needs.</p>
            </TiltSurface>
            <TiltSurface className="card" reveal>
              <div className={styles.cardIcon} aria-hidden="true">💬</div>
              <h3>AI Chatbots</h3>
              <p>Intelligent conversational agents that handle customer support and complex document parsing.</p>
            </TiltSurface>
          </div>
          <div className={styles.centerAction}>
            <Link href="/services" className="btn btn-secondary">View All Services</Link>
          </div>
        </div>
      </section>

      {/* Technology Showcase */}
      <section className={styles.technology} data-reveal="true">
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
            <div className={styles.techVisual} aria-hidden="true">
              <div className={styles.abstractShape}></div>
              <div className={styles.techLayerStack}>
                <div className={`${styles.techLayerCard} ${styles.techLayerTop}`}>
                  <span className={styles.layerDot} />
                  <span>Custom LLM Inference</span>
                </div>
                <div className={`${styles.techLayerCard} ${styles.techLayerMid}`}>
                  <span className={styles.layerDot} />
                  <span>Secure Edge API Gateway</span>
                </div>
                <div className={`${styles.techLayerCard} ${styles.techLayerBot}`}>
                  <span className={styles.layerDot} />
                  <span>Scalable Microservices</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Work With Us Section */}
      <section className={styles.workWithUs} data-reveal="true">
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Work With Us</h2>
            <p>Collaborate with Strykr Innovations to bring your ideas to life.</p>
          </div>
          <div className={styles.servicesGrid}>
            <TiltSurface className="card" reveal>
              <div className={styles.cardIcon} aria-hidden="true">🚀</div>
              <h3>Startups</h3>
              <p>Launch your MVP faster with our AI-driven development workflows.</p>
            </TiltSurface>
            <TiltSurface className="card" reveal>
              <div className={styles.cardIcon} aria-hidden="true">🏢</div>
              <h3>Enterprises</h3>
              <p>Scale your operations with custom automation and intelligent platforms.</p>
            </TiltSurface>
            <TiltSurface className="card" reveal>
              <div className={styles.cardIcon} aria-hidden="true">🤝</div>
              <h3>Partnerships</h3>
              <p>Join forces with our student-led team for mutual growth and innovation.</p>
            </TiltSurface>
          </div>
          <div className={styles.centerAction}>
            <Link href="/contact" className="btn btn-secondary">Contact Team Strykr</Link>
          </div>
        </div>
      </section>

      {/* Careers at Strykr Section */}
      <section className={styles.careersSection} data-reveal="true">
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
          <div className={styles.careersVisual} aria-hidden="true">
            <div className={styles.abstractShape}></div>
            <div className={styles.careersLayerStack}>
              <div className={styles.careersLayerCard}>
                <strong>Product Engineering</strong>
                <span>Next.js, AI Agents &amp; APIs</span>
              </div>
              <div className={styles.careersLayerCard}>
                <strong>Applied Research</strong>
                <span>Automation &amp; Custom Workflows</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Updates (rendered only when published announcements exist) */}
      {latestUpdates.length > 0 && (
        <section className={styles.services} data-reveal="true">
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2>Latest Updates</h2>
              <p>Recent company announcements and milestones from Strykr Innovations.</p>
            </div>
            <div className={styles.servicesGrid}>
              {latestUpdates.map((item) => (
                <TiltSurface key={item.id} className="card" reveal>
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      color: "var(--color-accent-blue-hover)",
                      marginBottom: "0.65rem",
                    }}
                  >
                    {item.category}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                </TiltSurface>
              ))}
            </div>
            <div className={styles.centerAction}>
              <Link href="/events" className="btn btn-secondary">View All Updates</Link>
            </div>
          </div>
        </section>
      )}

      {/* Newsletter / CTA */}
      <section className={styles.cta} data-reveal="true">
        <div className="container">
          <div className={styles.ctaContainer}>
            <h2>Ready to Transform Your Business?</h2>
            <p>Join the waitlist for our upcoming AI platforms and stay updated.</p>
            <WaitlistForm
              formClassName={styles.newsletterForm}
              inputClassName={styles.input}
              variant="banner"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
