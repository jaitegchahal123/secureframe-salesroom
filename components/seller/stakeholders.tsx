import { Award, Crown, Mail, Star, Users } from "lucide-react";
import type { Contact } from "@/lib/types";
import { dateLabel, initials } from "@/lib/format";

export function StakeholderMap({ contacts }: { contacts: Contact[] }) {
  const roles = ["Champion", "Economic Buyer", "Executive Sponsor"];
  return (
    <div className="module-stack">
      <div className="stakeholder-summary">
        <div>
          <span className="icon-tile icon-purple">
            <Users size={19} />
          </span>
          <strong>{contacts.length} stakeholders</strong>
          <span className="muted">One shared buying team</span>
        </div>
        <span className="source-label">ENGAGEMENT FROM CRM</span>
      </div>
      <div className="stakeholder-grid">
        {[...contacts]
          .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
          .map((contact) => (
            <article
              className={`stakeholder-card ${contact.is_primary ? "primary-contact" : ""}`}
              key={contact.id}
            >
              <div className="stakeholder-top">
                <span
                  className={`avatar avatar-lg ${contact.role === "Economic Buyer" ? "avatar-purple" : contact.role === "Executive Sponsor" ? "avatar-blue" : ""}`}
                >
                  {initials(`${contact.first_name} ${contact.last_name}`)}
                </span>
                {contact.is_primary && (
                  <span className="badge badge-green">
                    <Star size={11} />
                    Primary contact
                  </span>
                )}
              </div>
              <h3>
                {contact.first_name} {contact.last_name}
              </h3>
              <p className="contact-title">{contact.title}</p>
              <div className="chips">
                <span
                  className={`badge ${contact.role === "Champion" ? "badge-green" : contact.role === "Economic Buyer" ? "badge-purple" : contact.role === "Executive Sponsor" ? "badge-blue" : "badge-neutral"}`}
                >
                  {roles.includes(contact.role) &&
                    (contact.role === "Champion" ? (
                      <Award size={12} />
                    ) : (
                      <Crown size={12} />
                    ))}
                  {contact.role}
                </span>
                <span className="seniority">{contact.seniority}</span>
              </div>
              <div className="engagement">
                <div className="split-row">
                  <span>CRM engagement</span>
                  <strong>
                    {contact.engagement_score}
                    <span className="muted"> / 100</span>
                  </strong>
                </div>
                <div
                  className={`progress-track ${contact.engagement_score < 50 ? "progress-quiet" : ""}`}
                >
                  <span
                    style={{
                      width: `${Math.max(0, Math.min(100, contact.engagement_score))}%`,
                    }}
                  />
                </div>
              </div>
              <div className="contact-bottom">
                <span>
                  Last activity
                  <br />
                  <strong>{dateLabel(contact.last_activity_date)}</strong>
                </span>
                <a
                  className="btn btn-icon"
                  href={`mailto:${contact.email}`}
                  aria-label={`Email ${contact.first_name} ${contact.last_name}`}
                  title={contact.email}
                >
                  <Mail size={16} />
                </a>
              </div>
            </article>
          ))}
      </div>
      <p className="data-footnote">
        Roles, seniority, primary contact status, and engagement are provided by
        your CRM. No reporting relationships are inferred.
      </p>
    </div>
  );
}
