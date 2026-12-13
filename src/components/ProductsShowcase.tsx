"use client";

import { useState } from "react";
import Link from "next/link";
import type { ProjectItem } from "@/lib/content";
import TiltSurface from "@/components/TiltSurface";
import styles from "@/app/products/products.module.css";

interface ProductsShowcaseProps {
  projects: ProjectItem[];
}

const CATEGORIES = ["All", "Completed", "Ongoing", "Upcoming"] as const;

export default function ProductsShowcase({ projects }: ProductsShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <div>
      <div className={styles.filterBar} role="tablist" aria-label="Filter projects by stage">
        {CATEGORIES.map((category) => {
          const count =
            category === "All"
              ? projects.length
              : projects.filter((p) => p.category === category).length;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={`${styles.filterTab} ${
                activeCategory === category ? styles.filterTabActive : ""
              }`}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className={styles.emptyCard}>
          <p>No {activeCategory.toLowerCase()} projects published right now.</p>
        </div>
      ) : (
        <div className={styles.productsList}>
          {filtered.map((product) => (
            <TiltSurface
              key={product.id}
              className={styles.productCardWrap}
              innerClassName={styles.productCard}
              maxTiltDeg={2.5}
              liftPx={4}
            >
              <div className={styles.productInfo}>
                <div className={styles.badgeRow}>
                  <span className={styles.statusBadge}>{product.status}</span>
                  <span className={styles.categoryTag}>{product.category}</span>
                </div>
                <h2>
                  <Link href={`/products/${product.slug}`} className={styles.titleLink}>
                    {product.name}
                  </Link>
                </h2>
                <p className={styles.description}>{product.description}</p>
                {product.features?.length > 0 && (
                  <ul className={styles.featureList}>
                    {product.features.map((feature, i) => (
                      <li key={i}>✓ {feature}</li>
                    ))}
                  </ul>
                )}
                {product.tech_stack?.length > 0 && (
                  <div className={styles.techRow}>
                    {product.tech_stack.map((tech, i) => (
                      <span key={i} className={styles.techPill}>
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                <div className={styles.actions}>
                  <Link href={`/products/${product.slug}`} className="btn btn-primary">
                    View Project Details
                  </Link>
                  <Link
                    href={`/products/${product.slug}#waitlist`}
                    className="btn btn-secondary"
                  >
                    Join Waitlist
                  </Link>
                </div>
              </div>
              <Link
                href={`/products/${product.slug}`}
                className={styles.productPreview}
                aria-label={`View ${product.name} details`}
              >
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className={styles.previewImg}
                  />
                ) : (
                  <div className={styles.dashboardMockup}>
                    <div className={styles.mockupHeader}>
                      <span className={styles.dot}></span>
                      <span className={styles.dot}></span>
                      <span className={styles.dot}></span>
                    </div>
                    <div className={styles.mockupBody}>
                      <div className={styles.mockupLine}></div>
                      <div className={styles.mockupBlock}></div>
                      <div
                        className={styles.mockupLine}
                        style={{ width: "60%" }}
                      ></div>
                    </div>
                  </div>
                )}
              </Link>
            </TiltSurface>
          ))}
        </div>
      )}
    </div>
  );
}
