import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ExternalLink,
  Mail,
  ShieldCheck,
} from "lucide-react";
import type {
  Account,
  Contact,
  Content,
  CrmUser,
  Opportunity,
  Room,
} from "@/lib/types";
import { dateLabel, initials, contentLabels } from "@/lib/format";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/logout-button";
import { ContentIcon } from "@/components/content-icon";
import { ResourceViewer } from "./resource-viewer";

type Props = {
  room: Room;
  account: Account;
  contacts: Contact[];
  opportunity: Opportunity | null;
  resources: Content[];
  viewer: CrmUser;
  preview?: boolean;
  activeResource?: Content;
  section?: "resources" | "team" | "next";
};
export function BuyerPortal({
  room,
  account,
  contacts,
  opportunity,
  resources,
  viewer,
  preview = false,
  activeResource,
  section = "resources",
}: Props) {
  const base = preview
    ? `/seller/preview/${account.id}`
    : `/room/${account.id}`;
  const primary = contacts.find((contact) => contact.is_primary);
  const firstName = preview
    ? primary?.first_name || account.name
    : viewer.name.split(" ")[0];
  return (
    <div className={`buyer-portal ${preview ? "is-preview" : ""}`}>
      {preview && (
        <div className="preview-bar">
          <span>
            <EyeIcon />
            Seller preview ·{" "}
            {room.published ? "Published room" : "Unpublished draft"}
          </span>
          <Link href={`/seller?account=${account.id}`}>
            Back to room builder <ArrowRight size={13} />
          </Link>
        </div>
      )}
      <div className="buyer-hero-shell">
        <header className="buyer-topbar">
          <Link href={base} aria-label="Sales room home">
            <Brand light />
          </Link>
          <div>
            <span className="buyer-secure-label">
              <ShieldCheck size={13} />
              Your shared workspace
            </span>
            {!preview && <LogoutButton />}
          </div>
        </header>
        <section className="buyer-hero">
          <div className="buyer-welcome">
            <div className="buyer-company">
              <Building2 size={23} strokeWidth={1.5} />
              <span>{account.name}</span>
            </div>
            <h1>Welcome, {firstName}.</h1>
            <p>{room.welcomeMessage}</p>
            <Link className="btn btn-hero" href={`${base}#resources`}>
              Explore your resources <ArrowRight size={15} />
            </Link>
          </div>
          <aside className="seller-contact-card">
            <span className="contact-eyebrow">HAVE A QUESTION?</span>
            <div className="seller-contact-person">
              <span className="avatar avatar-contact">
                {initials(room.seller.name)}
              </span>
              <div>
                <strong>{room.seller.name}</strong>
                <span>Your account representative</span>
              </div>
            </div>
            <a className="seller-email" href={`mailto:${room.seller.email}`}>
              <Mail size={12} />
              {room.seller.email}
            </a>
            <a
              className="btn btn-contact"
              href={`mailto:${room.seller.email}?subject=${encodeURIComponent(`${account.name} — sales room`)}`}
            >
              <Mail size={13} />
              Contact your account team
              <ArrowRight size={13} />
            </a>
            <p>Questions? We’re here to help.</p>
          </aside>
        </section>
      </div>
      <main className="buyer-content" id="main-content">
        {activeResource ? (
          <section className="resource-detail">
            <Link className="back-link" href={`${base}#resources`}>
              <ArrowLeft size={14} />
              Back to all resources
            </Link>
            <div className="resource-detail-heading">
              <ContentIcon type={activeResource.type} />
              <div>
                <span className="eyebrow">{activeResource.category}</span>
                <h2>{activeResource.title}</h2>
              </div>
            </div>
            <p className="resource-description">{activeResource.description}</p>
            <ResourceViewer content={activeResource} accountId={account.id} />
            <div className="resource-tags">
              {activeResource.tags.map((tag) => (
                <span className="chip" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </section>
        ) : (
          <>
            <nav className="buyer-section-nav" aria-label="Room sections">
              {(
                [
                  ["resources", "Resources"],
                  ["team", "Your team"],
                  ["next", "Next steps"],
                ] as const
              ).map(([id, label]) => (
                <Link
                  key={id}
                  className={section === id ? "selected" : undefined}
                  aria-current={section === id ? "page" : undefined}
                  href={id === "resources" ? base : `${base}?section=${id}`}
                  scroll={false}
                >
                  {label}
                </Link>
              ))}
              <span>Prepared for {account.name}</span>
            </nav>
            {section === "resources" && (
              <section id="resources" className="buyer-resources">
                <div className="buyer-section-heading">
                  <div>
                    <h2>Resources</h2>
                    <p>
                      Everything you need to evaluate and take your next step.
                    </p>
                  </div>
                  <span className="resource-count">
                    {resources.length} curated{" "}
                    {resources.length === 1 ? "resource" : "resources"}
                  </span>
                </div>
                {resources.length ? (
                  <div className="buyer-resource-grid">
                    {resources.map((item) => (
                      <article className="buyer-resource-card" key={item.id}>
                        <div className="split-row">
                          <ContentIcon type={item.type} />
                          <span className="buyer-card-category">
                            {item.category}
                          </span>
                        </div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        <div className="buyer-card-footer">
                          <Link
                            href={`${base}/resources/${item.id}`}
                            className="btn btn-small"
                          >
                            {item.type === "video" ? "Watch" : "View"}
                            <ArrowRight size={12} />
                          </Link>
                          <span>{contentLabels[item.type]}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="panel empty-state">
                    <h3>Your resources are on the way.</h3>
                    <p>Your account team is preparing a collection for you.</p>
                  </div>
                )}
              </section>
            )}
            {section === "team" && (
              <section className="buyer-team-section" id="your-team">
                <div className="buyer-section-heading">
                  <div>
                    <h2>Your team</h2>
                    <p>The people moving this partnership forward.</p>
                  </div>
                  <span className="source-label">{account.name}</span>
                </div>
                <div className="buyer-people">
                  {contacts
                    .filter(
                      (contact) =>
                        contact.is_primary ||
                        ["Economic Buyer", "Executive Sponsor"].includes(
                          contact.role,
                        ),
                    )
                    .map((contact) => (
                      <div className="buyer-person" key={contact.id}>
                        <span className="avatar">
                          {initials(
                            `${contact.first_name} ${contact.last_name}`,
                          )}
                        </span>
                        <div>
                          <strong>
                            {contact.first_name} {contact.last_name}
                          </strong>
                          <span>{contact.title}</span>
                          <small>{contact.role}</small>
                        </div>
                        {contact.is_primary && (
                          <span className="primary-person">
                            <CheckCircle2
                              size={15}
                              aria-label="Primary contact"
                            />
                          </span>
                        )}
                      </div>
                    ))}
                </div>
              </section>
            )}
            {section === "next" && (
              <section className="buyer-next-section" id="next-steps">
                <div className="buyer-section-heading">
                  <div>
                    <h2>What’s next</h2>
                    <p>A little clarity on the path ahead.</p>
                  </div>
                  {opportunity && (
                    <span className="badge badge-green">
                      {opportunity.stage}
                    </span>
                  )}
                </div>
                {opportunity && (
                  <div className="buyer-next-card">
                    <span className="icon-tile icon-green">
                      <ArrowRight size={18} />
                    </span>
                    <div>
                      <span className="eyebrow">NEXT STEP</span>
                      <p>{opportunity.next_step}</p>
                      <span className="next-close">
                        <CalendarDays size={13} />
                        Target close: {dateLabel(opportunity.close_date)}
                      </span>
                    </div>
                  </div>
                )}
                {room.milestones.length > 0 && (
                  <div className="buyer-milestones">
                    {room.milestones.map((milestone) => (
                      <div key={milestone.id}>
                        <span
                          className={`milestone-check ${milestone.completed ? "done" : ""}`}
                        >
                          {milestone.completed && <Check size={12} />}
                        </span>
                        <strong className={milestone.completed ? "struck" : ""}>
                          {milestone.title}
                        </strong>
                        <span>{dateLabel(milestone.dueDate)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
        <footer className="buyer-footer">
          <Brand />
          <div>
            <span>© {new Date().getFullYear()} Secureframe</span>
            <span className="footer-divider" />
            <span>A shared space for {account.name}</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
function EyeIcon() {
  return <ExternalLink size={13} />;
}
