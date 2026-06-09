import styles from "./about.module.css";
import Link from "next/link";

export default function About() {
  return (
    <div className={styles.aboutPage}>
      {/* Header Section */}
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">About Strykr Innovations</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            A student-led AI and automation startup bridging the gap between futuristic ideas and real-world business solutions.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className={styles.story}>
        <div className={`container ${styles.storyContainer}`}>
          <div className={styles.storyContent}>
            <h2>Our Story</h2>
            <p>
              Strykr Innovations began with a vision to democratize access to advanced artificial intelligence for businesses of all sizes. Built from the ground up by a passionate team of student innovators, we strive to engineer software that isn&apos;t just powerful, but also accessible and intuitive.
            </p>
            <p>
              We believe that the future of business operations lies in intelligent automation. Our goal is to replace repetitive manual tasks with elegant, scalable AI systems.
            </p>
          </div>
          <div className={styles.storyVisual}>
            <div className={styles.imagePlaceholder}>
              <span>Team Collaboration Workspace</span>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className={styles.values}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: "3rem" }}>
            <h2>Our Core Values</h2>
          </div>
          <div className={styles.valuesGrid}>
            <div className="card">
              <h3>Innovation First</h3>
              <p>We push the boundaries of modern technology to build solutions that redefine industry standards.</p>
            </div>
            <div className="card">
              <h3>Scalability</h3>
              <p>Our architecture is designed to grow with your business, supporting seamless transitions from startup to enterprise.</p>
            </div>
            <div className="card">
              <h3>User-Centric</h3>
              <p>We prioritize intuitive design and smooth UI/UX in every platform we create.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.cta}>
        <div className="container text-center">
          <h2>Join Our Journey</h2>
          <p style={{ maxWidth: "600px", margin: "0 auto 2rem" }}>
            Whether you&apos;re looking for advanced automation solutions or want to collaborate with our team, we&apos;re ready to connect.
          </p>
          <Link href="/contact" className="btn btn-primary">Get in Touch</Link>
        </div>
      </section>
    </div>
  );
}
