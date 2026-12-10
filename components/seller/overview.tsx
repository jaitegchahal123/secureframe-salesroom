import {
  ArrowRight,
  Building2,
  MapPin,
  Users,
  BriefcaseBusiness,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Globe2,
  Layers3,
} from "lucide-react";
import type {
  Account,
  Enrichment,
  Opportunity,
  Room,
  Contact,
  ModuleName,
} from "@/lib/types";
import { dateLabel, money } from "@/lib/format";

export function AccountOverview({
  account,
  enrichment,
  opportunity,
  room,
  contacts,
  onNavigate,
}: {
  account: Account;
  enrichment: Enrichment;
  opportunity: Opportunity | null;
  room: Room;
  contacts: Contact[];
  onNavigate: (module: ModuleName) => void;
}) {
  return (
    <div className="module-stack">
      <div className="account-banner">
        <div className="company-monogram">
          <Building2 size={28} strokeWidth={1.5} />
        </div>
        <div>
          <span className="eyebrow">ACCOUNT SNAPSHOT</span>
          <h2>{account.name}</h2>
          <p>
            {account.industry}
            <span className="dot-separator">·</span>
            {account.domain}
          </p>
        </div>
        <span className="badge badge-green">{account.account_stage}</span>
      </div>
      <div className="metric-grid">
        <Metric
          icon={<Users size={17} />}
          label="Employees"
          value={account.employee_count.toLocaleString("en-US")}
        />
        <Metric
          icon={<TrendingUp size={17} />}
          label="Annual revenue"
          value={account.annual_revenue}
        />
        <Metric
          icon={<MapPin size={17} />}
          label="Headquarters"
          value={account.hq_location}
        />
        <Metric
          icon={<BriefcaseBusiness size={17} />}
          label="Opportunity value"
          value={
            opportunity
              ? money(opportunity.amount, opportunity.currency)
              : "Not selected"
          }
        />
      </div>
      <div className="overview-columns">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Account intelligence</h3>
              <p>A closer look at your customer.</p>
            </div>
            <span className="source-label">CRM DATA</span>
          </div>
          <div className="detail-grid">
            <Detail label="Account owner" value={account.account_owner} />
            <Detail label="Funding stage" value={enrichment.funding_stage} />
            <Detail label="Industry" value={account.industry} />
            <Detail
              label="Account created"
              value={dateLabel(account.created_at)}
            />
          </div>
          <div className="panel-divider" />
          <div className="section-label">
            <Layers3 size={15} /> Technology stack
          </div>
          <div className="chips">
            {account.tech_stack.map((tech) => (
              <span className="chip" key={tech}>
                {tech}
              </span>
            ))}
          </div>
          <div className="section-label spaced">
            <ShieldCheck size={15} /> Compliance frameworks
          </div>
          <div className="chips">
            {enrichment.compliance_frameworks.map((item) => (
              <span className="chip chip-green" key={item}>
                {item}
              </span>
            ))}
          </div>
        </section>
        <section className="panel fit-panel">
          <div className="panel-heading">
            <div>
              <h3>Account fit</h3>
              <p>Ideal customer profile alignment.</p>
            </div>
            <Sparkles size={17} />
          </div>
          <div className="fit-score">
            <strong>{account.icp_fit_score}</strong>
            <span>/ 100</span>
          </div>
          <div className="progress-track">
            <span
              style={{
                width: `${Math.max(0, Math.min(100, account.icp_fit_score))}%`,
              }}
            />
          </div>
          <p className="small muted">ICP fit score provided by the CRM.</p>
          <div className="panel-divider" />
          <div className="split-row">
            <span className="muted">Web traffic</span>
            <span className="badge badge-green">
              <TrendingUp size={12} />
              {enrichment.web_traffic_trend}
            </span>
          </div>
          <div className="social-stats">
            <div>
              <strong>
                {enrichment.social_presence.linkedin.toLocaleString("en-US")}
              </strong>
              <span>LinkedIn followers</span>
            </div>
            <div>
              <strong>
                {enrichment.social_presence.twitter.toLocaleString("en-US")}
              </strong>
              <span>Twitter followers</span>
            </div>
          </div>
        </section>
      </div>
      <section className="news-panel">
        <span className="icon-tile icon-blue">
          <Globe2 size={19} />
        </span>
        <div>
          <span className="eyebrow">LATEST COMPANY NEWS</span>
          <p>{account.recent_news}</p>
        </div>
      </section>
      <div className="overview-columns">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Enrichment signals</h3>
              <p>Useful context for your next conversation.</p>
            </div>
          </div>
          <div className="section-label">Currently hiring</div>
          <ul className="signal-list">
            {enrichment.hiring_signals.map((signal) => (
              <li key={signal}>
                <span className="small-dot" />
                {signal}
              </li>
            ))}
          </ul>
          <div className="section-label spaced">Additional technologies</div>
          <div className="chips">
            {enrichment.technologies
              .filter((tech) => !account.tech_stack.includes(tech))
              .map((tech) => (
                <span className="chip" key={tech}>
                  {tech}
                </span>
              ))}
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Your room at a glance</h3>
              <p>Build a thoughtful buying experience.</p>
            </div>
          </div>
          <button
            className="room-summary-row"
            onClick={() => onNavigate("stakeholders")}
          >
            <span>
              <Users size={17} />
              Stakeholders
            </span>
            <strong>{contacts.length}</strong>
            <ArrowRight size={15} />
          </button>
          <button
            className="room-summary-row"
            onClick={() => onNavigate("content")}
          >
            <span>
              <Layers3 size={17} />
              Curated resources
            </span>
            <strong>{room.contentIds.length}</strong>
            <ArrowRight size={15} />
          </button>
          <button
            className="room-summary-row"
            onClick={() => onNavigate("deal")}
          >
            <span>
              <BriefcaseBusiness size={17} />
              Deal stage
            </span>
            <strong>{opportunity?.stage || "Select deal"}</strong>
            <ArrowRight size={15} />
          </button>
        </section>
      </div>
    </div>
  );
}
function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="metric-card">
      <div className="metric-label">
        {icon}
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
    </div>
  );
}
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
