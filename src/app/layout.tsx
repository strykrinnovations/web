import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Strykr Innovations | AI & Automation Startup",
  description: "Strykr Innovations creates AI-powered software and automation solutions designed to simplify business operations and empower modern digital transformation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
        <div className="floating-widgets">
          <a href="https://wa.me/919462536902" target="_blank" rel="noopener noreferrer" className="floating-btn whatsapp-btn" aria-label="Chat on WhatsApp">
            💬
          </a>
          <a href="/contact" className="floating-btn contact-btn" aria-label="Contact Us">
            📧
          </a>
        </div>
      </body>
    </html>
  );
}
