import styles from "../../components/policy.module.css";
import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "Read the Privacy Policy for Strykr Innovations explaining how information is collected, used, stored, and safeguarded.",
  path: "/privacy",
});

export default function PrivacyPolicy() {
  return (
    <div className={styles.policyPage}>
      <div className={`container ${styles.policyContainer}`}>
        <h1 className={styles.title}>Privacy Policy</h1>
        <p className={styles.lastUpdated}>Last Updated: June 2026</p>

        <div className={styles.content}>
          <p>
            At Strykr Innovations, we value your privacy and are committed to protecting the information you share with us. This Privacy Policy explains how we collect, use, store, and safeguard your information when you use our website, forms, services, or communicate with us.
          </p>
          <p>
            By accessing our website or using our services, you agree to the practices described in this Privacy Policy.
          </p>

          <hr />

          <h2>1. Information We Collect</h2>
          <p>We may collect information that you voluntarily provide through:</p>
          <ul>
            <li>Contact forms</li>
            <li>Internship or joining forms</li>
            <li>Email communication</li>
            <li>Social media interactions</li>
            <li>Project enquiries</li>
            <li>Collaboration requests</li>
          </ul>
          <p>The information collected may include:</p>
          <ul>
            <li>Full Name</li>
            <li>Email Address</li>
            <li>Phone Number</li>
            <li>Organization/College Name</li>
            <li>Project Details</li>
            <li>Resume/CV</li>
            <li>Portfolio Links</li>
            <li>Uploaded Files or Documents</li>
          </ul>
          <p>We may also collect limited technical information such as:</p>
          <ul>
            <li>Browser type</li>
            <li>Device information</li>
            <li>General website usage analytics</li>
            <li>IP address (through analytics tools or hosting services)</li>
          </ul>

          <hr />

          <h2>2. How We Use Your Information</h2>
          <p>The information collected may be used for:</p>
          <ul>
            <li>Responding to enquiries</li>
            <li>Project discussions and communication</li>
            <li>Internship and recruitment processes</li>
            <li>Providing services and support</li>
            <li>Improving website functionality</li>
            <li>Internal operational purposes</li>
            <li>Sending updates or important communication</li>
          </ul>
          <p>We only collect information that is reasonably necessary for communication and service-related purposes.</p>

          <hr />

          <h2>3. Information Sharing</h2>
          <p>Strykr Innovations does not intentionally sell, rent, or trade personal information to third parties.</p>
          <p>Information may only be shared:</p>
          <ul>
            <li>With trusted service providers required for operations</li>
            <li>When required by law or legal process</li>
            <li>To protect the rights, safety, or security of Strykr and its users</li>
          </ul>

          <hr />

          <h2>4. Third-Party Services</h2>
          <p>Our website may use third-party platforms and services including:</p>
          <ul>
            <li>Google Forms</li>
            <li>Google Analytics</li>
            <li>Hosting Providers</li>
            <li>Social Media Platforms</li>
            <li>Communication Tools</li>
          </ul>
          <p>These third-party services may collect data according to their own privacy policies. We encourage users to review their policies separately.</p>
          <p>Strykr is not responsible for the privacy practices of third-party platforms.</p>

          <hr />

          <h2>5. Data Security</h2>
          <p>We aim to use reasonable security practices to help protect user information from unauthorized access, misuse, or disclosure.</p>
          <p>However, no method of online transmission or digital storage is completely secure, and we cannot guarantee absolute security.</p>

          <hr />

          <h2>6. Cookies &amp; Analytics</h2>
          <p>Our website may use cookies or analytics tools to:</p>
          <ul>
            <li>Improve user experience</li>
            <li>Understand website traffic</li>
            <li>Analyze performance and engagement</li>
          </ul>
          <p>Users may disable cookies through their browser settings if preferred.</p>

          <hr />

          <h2>7. Internship &amp; Recruitment Data</h2>
          <p>Information submitted through internship or joining forms may be reviewed internally for recruitment, collaboration, or opportunity-related purposes.</p>
          <p>Submission of information does not guarantee selection, employment, or onboarding.</p>

          <hr />

          <h2>8. User Rights</h2>
          <p>Users may request to:</p>
          <ul>
            <li>Access their submitted information</li>
            <li>Correct inaccurate data</li>
            <li>Request deletion of submitted information (where reasonably possible)</li>
          </ul>
          <p>Requests can be made through official communication channels listed on the website.</p>

          <hr />

          <h2>9. Children&apos;s Privacy</h2>
          <p>Our services are not specifically directed toward children under the age required by applicable local laws. Users should use the platform responsibly and with appropriate supervision where necessary.</p>

          <hr />

          <h2>10. Changes to This Privacy Policy</h2>
          <p>Strykr Innovations may update or modify this Privacy Policy at any time without prior notice.</p>
          <p>Continued use of the website after updates indicates acceptance of the revised policy.</p>

          <hr />

          <h2>11. Contact Us</h2>
          <p>If you have any questions regarding this Privacy Policy or how information is handled, you may contact us through the official communication channels provided on our website.</p>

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
