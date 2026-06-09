import styles from "./careers.module.css";

export default function Careers() {
  const openings = [
    {
      title: "Frontend Developer Intern",
      type: "Internship",
      location: "Remote",
      description: "Work with Next.js and React to build beautiful, responsive user interfaces for our upcoming SaaS products."
    },
    {
      title: "AI Engineer Intern",
      type: "Internship",
      location: "Hybrid / Remote",
      description: "Help develop and train local machine learning models and integrate LLM APIs into our automation pipelines."
    },
    {
      title: "Product Design Intern",
      type: "Internship",
      location: "Remote",
      description: "Create stunning UI/UX designs, wireframes, and prototypes for our suite of AI tools."
    }
  ];

  return (
    <div className={styles.careersPage}>
      <section className={styles.header}>
        <div className="container text-center">
          <h1 className="animate-fade-in">Join Strykr Innovations</h1>
          <p className={`${styles.subtitle} animate-fade-in delay-100`}>
            Be part of a dynamic, student-led startup pushing the boundaries of AI and automation.
          </p>
        </div>
      </section>

      <section className={styles.culture}>
        <div className={`container ${styles.cultureContainer}`}>
          <div className={styles.cultureContent}>
            <h2>Our Culture</h2>
            <p>
              We foster an environment of relentless learning and rapid innovation. As a student-led company, we value fresh perspectives, bold ideas, and the courage to tackle complex problems.
            </p>
            <ul className={styles.benefitsList}>
              <li>✓ Flexible Remote Work</li>
              <li>✓ Hands-on AI Experience</li>
              <li>✓ Mentorship & Growth</li>
              <li>✓ Collaborative Environment</li>
            </ul>
          </div>
          <div className={styles.cultureVisual}>
            <div className={styles.imagePlaceholder}>
              <span>Startup Culture</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.openings}>
        <div className="container">
          <h2 className="text-center" style={{ marginBottom: "3rem" }}>Open Positions</h2>
          <div className={styles.jobList}>
            {openings.map((job, index) => (
              <div key={index} className={styles.jobCard}>
                <div className={styles.jobHeader}>
                  <h3>{job.title}</h3>
                  <span className={styles.badge}>{job.type}</span>
                </div>
                <p className={styles.location}>📍 {job.location}</p>
                <p className={styles.description}>{job.description}</p>
                <button className="btn btn-primary" disabled>Apply Now (Coming Soon)</button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
