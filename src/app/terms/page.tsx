import styles from "../../components/policy.module.css";
import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Terms & Conditions",
  description:
    "Read the Terms & Conditions governing access to and use of Strykr Innovations website, services, and digital platforms.",
  path: "/terms",
});

export default function TermsAndConditions() {
  return (
    <div className={styles.policyPage}>
      <div className={`container ${styles.policyContainer}`}>
        <h1 className={styles.title}>Terms &amp; Conditions</h1>
        <p className={styles.lastUpdated}>Last Updated: June 2026</p>

        <div className={styles.content}>
          <p>
            Welcome to Strykr Innovations. By accessing or using our website, services, products, tools, or digital platforms, you agree to comply with and be bound by the following Terms &amp; Conditions. Please read them carefully before using our services.
          </p>

          <hr />

          <h2>1. About Strykr</h2>
          <p>
            Strykr Innovations is a technology-focused startup working in areas such as Artificial Intelligence, software solutions, website development, mobile applications, UI/UX design, consulting, SaaS tools, automation, and digital innovation services.
          </p>
          <p>
            Strykr is currently operating as an independent startup initiative and may complete formal business registration in the future as operations expand.
          </p>

          <hr />

          <h2>2. Acceptance of Terms</h2>
          <p>
            By using our website or contacting us for services, collaborations, internships, or projects, you acknowledge that you have read, understood, and agreed to these Terms &amp; Conditions.
          </p>
          <p>
            If you do not agree with any part of these terms, please discontinue use of our website and services.
          </p>

          <hr />

          <h2>3. Services</h2>
          <p>Strykr may provide services including but not limited to:</p>
          <ul>
            <li>AI &amp; Machine Learning Solutions</li>
            <li>Website Development</li>
            <li>Mobile Application Development</li>
            <li>UI/UX &amp; Graphic Design</li>
            <li>SaaS Product Development</li>
            <li>Technical Consulting</li>
            <li>Automation Solutions</li>
            <li>Internship &amp; Learning Opportunities</li>
            <li>Startup Technology Support</li>
          </ul>
          <p>The availability, pricing, features, and scope of services may change at any time without prior notice.</p>

          <hr />

          <h2>4. Project Discussions &amp; Enquiries</h2>
          <p>
            Information submitted through contact forms, enquiry forms, emails, or communication channels is used solely for communication, project discussions, and service-related purposes.
          </p>
          <p>
            Submitting an enquiry does not create a legally binding business agreement unless a separate written agreement or contract is established.
          </p>

          <hr />

          <h2>5. Internship &amp; Collaboration Applications</h2>
          <p>
            Applications submitted for internships, collaborations, or joining opportunities do not guarantee selection, onboarding, employment, or partnership.
          </p>
          <p>Strykr reserves the right to:</p>
          <ul>
            <li>Accept or reject applications</li>
            <li>Modify roles or responsibilities</li>
            <li>Close opportunities without notice</li>
            <li>Conduct interviews or assessments before selection</li>
          </ul>

          <hr />

          <h2>6. Intellectual Property</h2>
          <p>
            All logos, branding, graphics, website content, designs, text, source code, and digital assets available on the Strykr website are the intellectual property of Strykr Innovations unless otherwise stated.
          </p>
          <p>You may not:</p>
          <ul>
            <li>Copy or reproduce content</li>
            <li>Use branding without permission</li>
            <li>Redistribute website material</li>
            <li>Claim ownership of Strykr assets</li>
          </ul>
          <p>without prior written permission.</p>

          <hr />

          <h2>7. Third-Party Tools &amp; Links</h2>
          <p>
            Our website may contain links to third-party platforms, software, APIs, forms, or services including Google Forms, social media platforms, payment gateways, or external tools.
          </p>
          <p>Strykr is not responsible for:</p>
          <ul>
            <li>Third-party content</li>
            <li>External platform availability</li>
            <li>Privacy practices of external websites</li>
            <li>Third-party service interruptions</li>
          </ul>
          <p>Users should review the terms and privacy policies of external services separately.</p>

          <hr />

          <h2>8. No Guarantees or Warranties</h2>
          <p>While we aim to provide high-quality and reliable solutions, Strykr does not guarantee:</p>
          <ul>
            <li>Continuous website availability</li>
            <li>Error-free services</li>
            <li>Specific business outcomes</li>
            <li>Guaranteed project approval</li>
            <li>Guaranteed internship selection</li>
            <li>Guaranteed software compatibility</li>
          </ul>
          <p>All services are provided on an &quot;as available&quot; and &quot;as applicable&quot; basis.</p>

          <hr />

          <h2>9. Limitation of Liability</h2>
          <p>Strykr Innovations shall not be held liable for:</p>
          <ul>
            <li>Direct or indirect losses</li>
            <li>Data loss</li>
            <li>Delays in communication</li>
            <li>Technical interruptions</li>
            <li>Business losses</li>
            <li>Third-party service failures</li>
            <li>Temporary website downtime</li>
          </ul>
          <p>resulting from the use of our website or services.</p>

          <hr />

          <h2>10. User Responsibilities</h2>
          <p>Users agree not to:</p>
          <ul>
            <li>Misuse the website</li>
            <li>Attempt unauthorized access</li>
            <li>Upload malicious files or harmful content</li>
            <li>Submit false information</li>
            <li>Use services for unlawful purposes</li>
          </ul>
          <p>Strykr reserves the right to restrict access if misuse is detected.</p>

          <hr />

          <h2>11. Privacy</h2>
          <p>Information shared through forms or communication channels may be used for:</p>
          <ul>
            <li>Client communication</li>
            <li>Project discussions</li>
            <li>Recruitment processes</li>
            <li>Service updates</li>
            <li>Internal operational purposes</li>
          </ul>
          <p>We aim to handle user information responsibly and do not intentionally sell personal data to third parties.</p>

          <hr />

          <h2>12. Modifications to Terms</h2>
          <p>
            Strykr may update or modify these Terms &amp; Conditions at any time without prior notice. Continued use of the website after changes indicates acceptance of the updated terms.
          </p>

          <hr />

          <h2>13. Contact Information</h2>
          <p>
            For questions regarding these Terms &amp; Conditions, you may contact us through our official communication channels listed on the website.
          </p>

          <hr />
          <p>
            <strong>Strykr Innovations</strong><br />
            Building innovative digital solutions through technology, creativity, and innovation.
          </p>
        </div>
      </div>
    </div>
  );
}
