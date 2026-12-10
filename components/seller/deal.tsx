"use client";
import { useState } from "react";
import {
  CalendarDays,
  Check,
  Flag,
  Plus,
  Trash2,
  ArrowRight,
  Circle,
} from "lucide-react";
import type { Milestone, Opportunity } from "@/lib/types";
import { dateLabel, money } from "@/lib/format";

export function DealOverview({
  opportunity,
  milestones,
  onMilestones,
}: {
  opportunity: Opportunity | null;
  milestones: Milestone[];
  onMilestones: (items: Milestone[]) => void;
}) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  if (!opportunity)
    return (
      <section className="panel empty-state">
        <Flag size={24} />
        <h3>Select an opportunity</h3>
        <p>Choose a CRM opportunity above to see deal details.</p>
      </section>
    );
  function addMilestone(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim() || !dueDate) {
      setError("Add a title and due date.");
      return;
    }
    onMilestones([
      ...milestones,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        dueDate,
        completed: false,
      },
    ]);
    setTitle("");
    setDueDate("");
    setError("");
  }
  return (
    <div className="module-stack">
      <section className="deal-banner">
        <div>
          <span className="eyebrow">{opportunity.type}</span>
          <h2>{opportunity.name}</h2>
          <div className="button-row">
            <span className="badge badge-green">{opportunity.stage}</span>
            <span className="muted">Owned by {opportunity.owner}</span>
          </div>
        </div>
        <div className="deal-value">
          <strong>{money(opportunity.amount, opportunity.currency)}</strong>
          <span>{opportunity.currency} · Opportunity value</span>
        </div>
      </section>
      <div className="metric-grid metric-grid-three">
        <div className="metric-card">
          <div className="metric-label">
            <CalendarDays size={16} />
            Target close date
          </div>
          <strong>{dateLabel(opportunity.close_date)}</strong>
        </div>
        <div className="metric-card">
          <div className="metric-label">
            <Circle size={16} />
            Time in current stage
          </div>
          <strong>{opportunity.days_in_stage} days</strong>
        </div>
        <div className="metric-card">
          <div className="metric-label">
            <Flag size={16} />
            Opportunity created
          </div>
          <strong>{dateLabel(opportunity.created_at)}</strong>
        </div>
      </div>
      <section className="next-step-panel">
        <span className="icon-tile icon-green">
          <ArrowRight size={19} />
        </span>
        <div>
          <span className="eyebrow">NEXT STEP · FROM CRM</span>
          <p>{opportunity.next_step}</p>
        </div>
      </section>
      <div className="overview-columns">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Deal timeline</h3>
              <p>Confirmed dates and current status.</p>
            </div>
            <span className="source-label">CRM DATA</span>
          </div>
          <ol className="deal-timeline">
            <li>
              <span className="timeline-node complete">
                <Check size={12} />
              </span>
              <div>
                <span className="timeline-date">
                  {dateLabel(opportunity.created_at)}
                </span>
                <h4>Opportunity created</h4>
                <p>
                  {opportunity.type} · {opportunity.owner}
                </p>
              </div>
            </li>
            <li>
              <span className="timeline-node current" />
              <div>
                <span className="timeline-date">CURRENT STAGE</span>
                <h4>{opportunity.stage}</h4>
                <p>
                  {opportunity.days_in_stage} days in this stage, according to
                  CRM.
                </p>
              </div>
            </li>
            <li>
              <span className="timeline-node" />
              <div>
                <span className="timeline-date">
                  {dateLabel(opportunity.close_date)}
                </span>
                <h4>Target close</h4>
                <p>Expected date, not a completed milestone.</p>
              </div>
            </li>
          </ol>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Deal scope</h3>
              <p>What’s included in the conversation.</p>
            </div>
          </div>
          <div className="section-label">Products</div>
          <div className="product-list">
            {opportunity.products.map((product) => (
              <div key={product}>
                <Check size={15} />
                {product}
              </div>
            ))}
          </div>
          <div className="panel-divider" />
          <div className="section-label">Competitors in evaluation</div>
          <div className="chips">
            {opportunity.competitors.length ? (
              opportunity.competitors.map((name) => (
                <span className="chip" key={name}>
                  {name}
                </span>
              ))
            ) : (
              <span className="muted small">No competitors recorded.</span>
            )}
          </div>
        </section>
      </div>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Shared action plan</h3>
            <p>
              Optional milestones you add to this room. Visible to the buyer
              after saving and publishing.
            </p>
          </div>
          <span className="badge badge-neutral">ROOM-OWNED</span>
        </div>
        {milestones.length > 0 && (
          <div className="milestone-list">
            {milestones.map((m) => (
              <div className="milestone-row" key={m.id}>
                <input
                  type="checkbox"
                  aria-label={`Complete ${m.title}`}
                  checked={m.completed}
                  onChange={(event) =>
                    onMilestones(
                      milestones.map((item) =>
                        item.id === m.id
                          ? { ...item, completed: event.target.checked }
                          : item,
                      ),
                    )
                  }
                />
                <div>
                  <strong className={m.completed ? "struck" : ""}>
                    {m.title}
                  </strong>
                  <span>Due {dateLabel(m.dueDate)}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-icon"
                  aria-label={`Remove milestone ${m.title}`}
                  onClick={() =>
                    onMilestones(milestones.filter((item) => item.id !== m.id))
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
        <form className="milestone-form" onSubmit={addMilestone}>
          <label className="sr-only" htmlFor="milestone-title">
            Milestone title
          </label>
          <input
            id="milestone-title"
            placeholder="Add a next step for your team"
            value={title}
            maxLength={120}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
          <label className="sr-only" htmlFor="milestone-date">
            Milestone due date
          </label>
          <input
            id="milestone-date"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            required
          />
          <button className="btn" disabled={milestones.length >= 20}>
            <Plus size={15} />
            Add milestone
          </button>
        </form>
        {error && (
          <p role="alert" className="field-error">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
