"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  Flag,
  LayoutGrid,
  Layers3,
  LoaderCircle,
  Save,
  Send,
  Users,
  Building2,
  Globe2,
} from "lucide-react";
import type {
  Account,
  Contact,
  Content,
  CrmUser,
  Enrichment,
  ModuleName,
  Opportunity,
  Room,
} from "@/lib/types";
import { initials } from "@/lib/format";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/logout-button";
import { AccountOverview } from "./overview";
import { StakeholderMap } from "./stakeholders";
import { DealOverview } from "./deal";
import { ContentHub } from "./content-hub";

const modules = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutGrid,
    title: "A clear view of your customer.",
    subtitle: "The account context that brings your sales room together.",
  },
  {
    id: "stakeholders",
    label: "Stakeholders",
    icon: Users,
    title: "The people behind the partnership.",
    subtitle: "Understand the buying team and keep the right people connected.",
  },
  {
    id: "content",
    label: "Content",
    icon: Layers3,
    title: "The right resources. All in one place.",
    subtitle: "Curate a useful collection for your buyer’s next step.",
  },
  {
    id: "deal",
    label: "Deal",
    icon: Flag,
    title: "A shared path forward.",
    subtitle: "Keep the opportunity, key dates, and next steps in focus.",
  },
] as const;
type Props = {
  user: CrmUser;
  accounts: Account[];
  account: Account;
  contacts: Contact[];
  opportunities: Opportunity[];
  enrichment: Enrichment;
  content: Content[];
  initialRoom: Room;
  initialModule: ModuleName;
};
export function SellerWorkspace({
  user,
  accounts,
  account,
  contacts,
  opportunities,
  enrichment,
  content,
  initialRoom,
  initialModule,
}: Props) {
  const router = useRouter();
  const [active, setActive] = useState<ModuleName>(initialModule);
  const [room, setRoom] = useState(initialRoom);
  const [saved, setSaved] = useState(initialRoom);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const dirty = JSON.stringify(room) !== JSON.stringify(saved);
  const current = modules.find((module) => module.id === active)!;
  const opportunity =
    opportunities.find((item) => item.id === room.opportunityId) || null;
  useEffect(() => {
    if (!dirty) return;
    const prevent = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);
  function navigate(module: ModuleName) {
    setActive(module);
    window.history.replaceState(
      null,
      "",
      `/seller?account=${account.id}&module=${module}`,
    );
  }
  async function persist(published = room.published) {
    setPending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/rooms/${account.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...room, published }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Your changes could not be saved.");
      setRoom((currentRoom) =>
        currentRoom === room
          ? result.room
          : {
              ...currentRoom,
              revision: result.room.revision,
              updatedAt: result.room.updatedAt,
              published: result.room.published,
              publishedAt: result.room.publishedAt,
              seller: result.room.seller,
            },
      );
      setSaved(result.room);
      setMessage(
        published
          ? "Saved and live. Your buyer can see these changes."
          : saved.published
            ? "Room unpublished. Buyers can no longer access it."
            : "Room saved. Your changes are ready to preview.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="seller-shell">
      <aside className="seller-sidebar">
        <Link
          href="/seller"
          className="sidebar-brand"
          aria-label="Secureframe sales rooms"
        >
          <Brand />
        </Link>
        <div className="mobile-signout">
          <LogoutButton compact />
        </div>
        <div className="workspace-label">SALES WORKSPACE</div>
        <div className="sidebar-account">
          <span className="avatar avatar-company">
            {initials(account.name)}
          </span>
          <div>
            <strong>{account.name}</strong>
            <span>Digital sales room</span>
          </div>
        </div>
        <div className="nav-label">ROOM BUILDER</div>
        <nav aria-label="Room modules">
          {modules.map(({ id, label, icon: Icon }) => (
            <button
              className={`nav-item ${active === id ? "active" : ""}`}
              key={id}
              onClick={() => navigate(id)}
              aria-current={active === id ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={1.7} />
              {label}
              {id === "content" && (
                <span className="nav-count">{room.contentIds.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Globe2 size={17} />
            <strong>One room. One shared view.</strong>
            <p>Curate, preview, then publish when you’re ready.</p>
          </div>
          <div className="sidebar-user">
            <span className="avatar">{initials(user.name)}</span>
            <div>
              <strong>{user.name}</strong>
              <span>Sales representative</span>
            </div>
            <LogoutButton compact />
          </div>
        </div>
      </aside>
      <div className="seller-main">
        <header className="seller-topbar">
          <div className="breadcrumbs">
            <span>Sales rooms</span>
            <ChevronRight size={14} />
            <strong>{account.name}</strong>
          </div>
          <div className="topbar-actions">
            <span
              className={`publication-status ${saved.published ? "is-live" : ""}`}
            >
              <span />
              {saved.published ? "Published" : "Draft"}
            </span>
            {saved.revision > 0 && !dirty ? (
              <Link
                className="btn"
                href={`/seller/preview/${account.id}`}
                target="_blank"
              >
                <Eye size={15} />
                Preview
                <ArrowUpRight size={13} />
              </Link>
            ) : (
              <button
                className="btn"
                disabled
                title="Save your changes before previewing"
              >
                <Eye size={15} />
                Preview
              </button>
            )}
            <button
              className="btn"
              onClick={() => persist()}
              disabled={pending || (!dirty && saved.revision > 0)}
            >
              {pending ? (
                <LoaderCircle className="spin" size={15} />
              ) : (
                <Save size={15} />
              )}
              Save
            </button>
            <button
              className={`btn ${saved.published ? "" : "btn-primary"}`}
              disabled={
                pending || (!room.contentIds.length && !saved.published)
              }
              onClick={() => persist(!saved.published)}
            >
              <Send size={14} />
              {saved.published ? "Unpublish" : "Publish room"}
            </button>
          </div>
        </header>
        <main className="seller-content">
          <div className="workspace-heading">
            <div>
              <span className="eyebrow">{current.label.toUpperCase()}</span>
              <h1>{current.title}</h1>
              <p>{current.subtitle}</p>
            </div>
            <span className={`save-state ${dirty ? "unsaved" : ""}`}>
              {dirty ? (
                "Unsaved changes"
              ) : saved.revision > 0 ? (
                <>
                  <Check size={13} />
                  All changes saved
                </>
              ) : (
                "New room"
              )}
            </span>
          </div>
          <div className="room-selectors">
            <div className="select-field">
              <label htmlFor="account-select">
                <Building2 size={13} />
                Account
              </label>
              <div>
                <select
                  id="account-select"
                  value={account.id}
                  onChange={(event) => {
                    if (
                      !dirty ||
                      window.confirm(
                        "You have unsaved changes. Switch accounts and discard them?",
                      )
                    )
                      router.push(
                        `/seller?account=${event.target.value}&module=${active}`,
                      );
                  }}
                  disabled={pending}
                >
                  {accounts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </div>
            </div>
            <div className="select-field select-opportunity">
              <label htmlFor="opportunity-select">
                <Flag size={13} />
                Opportunity
              </label>
              <div>
                <select
                  id="opportunity-select"
                  value={room.opportunityId}
                  disabled={pending}
                  onChange={(event) =>
                    setRoom({ ...room, opportunityId: event.target.value })
                  }
                >
                  {!opportunities.length && (
                    <option value="">No opportunities available</option>
                  )}
                  {opportunities.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </div>
            </div>
          </div>
          {error && (
            <div className="notice notice-error" role="alert">
              {error}
            </div>
          )}
          {message && !dirty && (
            <div className="notice notice-success" role="status">
              <Check size={16} />
              {message}
            </div>
          )}
          {active === "overview" && (
            <>
              <AccountOverview
                account={account}
                enrichment={enrichment}
                opportunity={opportunity}
                room={room}
                contacts={contacts}
                onNavigate={navigate}
              />
              <section className="panel welcome-editor">
                <div className="panel-heading">
                  <div>
                    <h3>Make your buyer feel welcome</h3>
                    <p>
                      This message appears in the hero of your buyer’s room.
                    </p>
                  </div>
                  <span className="small muted">
                    {room.welcomeMessage.length}/600
                  </span>
                </div>
                <label className="sr-only" htmlFor="welcome-message">
                  Welcome message
                </label>
                <textarea
                  id="welcome-message"
                  rows={3}
                  maxLength={600}
                  value={room.welcomeMessage}
                  onChange={(event) =>
                    setRoom({ ...room, welcomeMessage: event.target.value })
                  }
                />
                <p className="data-footnote">
                  Save changes to update the message. Changes to a published
                  room are visible immediately.
                </p>
              </section>
            </>
          )}
          {active === "stakeholders" && <StakeholderMap contacts={contacts} />}
          {active === "content" && (
            <ContentHub
              content={content}
              selected={room.contentIds}
              onChange={(contentIds) => setRoom({ ...room, contentIds })}
            />
          )}
          {active === "deal" && (
            <DealOverview
              opportunity={opportunity}
              milestones={room.milestones}
              onMilestones={(milestones) => setRoom({ ...room, milestones })}
            />
          )}
          <footer className="seller-footer">
            <span>Secureframe sales rooms</span>
            <span>
              Connected to your CRM <span className="status-dot" />
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
