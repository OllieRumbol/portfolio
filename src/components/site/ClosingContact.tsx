import { useId } from "react";
import { ContactCta } from "@/components/site/ContactCta";
import { closingContact } from "@/content/site";
import styles from "@/components/site/ClosingContact.module.css";

// The last section of a page, above the footer: "Want to talk?" and the two contact
// actions, from .cta in d-modern-v3.html and projects-v3.html.
export function ClosingContact() {
  const headingId = useId();

  return (
    <section className={styles.closing} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        {closingContact.heading}
      </h2>
      <p className={styles.text}>{closingContact.text}</p>
      <ContactCta />
    </section>
  );
}
