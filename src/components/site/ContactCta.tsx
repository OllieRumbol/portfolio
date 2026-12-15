import { contactLabel, gitHub, linkedIn } from "@/content/site";
import styles from "@/components/site/ContactCta.module.css";

type ContactCtaProps = { className?: string };

// The two contact actions: "Message me on LinkedIn" and GitHub (spec section 6.1.9,
// item 1). A CV link goes here when the owner adds one (plan section 3.5, "CV").
export function ContactCta({ className = "" }: ContactCtaProps) {
  return (
    <div className={`${styles.actions} ${className}`.trim()}>
      <a
        className={`${styles.button} ${styles.primary}`}
        href={linkedIn.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {contactLabel}
      </a>
      <a
        className={styles.button}
        href={gitHub.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {gitHub.label}
      </a>
    </div>
  );
}
