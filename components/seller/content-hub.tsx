"use client";
import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  Search,
  Trash2,
  Layers3,
} from "lucide-react";
import type { Content } from "@/lib/types";
import { contentLabels } from "@/lib/format";
import { ContentIcon } from "@/components/content-icon";

export function ContentHub({
  content,
  selected,
  onChange,
}: {
  content: Content[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const filtered = useMemo(
    () =>
      content.filter(
        (item) =>
          (type === "all" || item.type === type) &&
          `${item.title} ${item.description} ${item.tags.join(" ")}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [content, type, search],
  );
  function move(index: number, offset: number) {
    const next = [...selected];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    onChange(next);
  }
  return (
    <div className="content-workspace">
      <section className="content-library">
        <div className="library-toolbar">
          <div className="search-field">
            <Search size={16} />
            <label className="sr-only" htmlFor="content-search">
              Search resources
            </label>
            <input
              id="content-search"
              placeholder="Search resources…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <label className="sr-only" htmlFor="content-type">
            Resource type
          </label>
          <select
            id="content-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="all">All types</option>
            {Object.entries(contentLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {value === "case_study" ? "Case studies" : `${label}s`}
              </option>
            ))}
          </select>
        </div>
        <div className="library-count">
          <span>{filtered.length} resources in your library</span>
          <span>Provided by CRM</span>
        </div>
        <div className="library-grid">
          {filtered.map((item) => {
            const added = selected.includes(item.id);
            return (
              <article
                className={`library-card${added ? " resource-selected" : ""}`}
                key={item.id}
              >
                <div className="split-row">
                  <ContentIcon type={item.type} />
                  <span className="resource-type">
                    {contentLabels[item.type]}
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="library-card-bottom">
                  <span>{item.category}</span>
                  <button
                    className={`btn btn-small ${added ? "btn-added" : ""}`}
                    disabled={added}
                    aria-label={
                      added ? `${item.title} added` : `Add ${item.title}`
                    }
                    onClick={() => onChange([...selected, item.id])}
                  >
                    {added ? (
                      <>
                        <Check size={14} />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus size={14} />
                        Add
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {filtered.length === 0 && (
          <div className="empty-state">
            <Search size={24} />
            <h3>No matching resources</h3>
            <p>Try another keyword or resource type.</p>
            <button
              className="btn"
              onClick={() => {
                setSearch("");
                setType("all");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
      <aside className="selected-panel">
        <div className="selected-heading">
          <span className="icon-tile icon-small icon-green">
            <Layers3 size={15} />
          </span>
          <h3>In this room</h3>
          <span className="count-badge">{selected.length}</span>
        </div>
        <p className="muted small">
          Your buyer sees these resources in this order.
        </p>
        {selected.length === 0 ? (
          <div className="selected-empty">
            <Layers3 size={25} />
            <strong>Make this room yours</strong>
            <p>Add useful resources from the library to get started.</p>
          </div>
        ) : (
          <ol className="selected-list">
            {selected.map((id, index) => {
              const item = content.find((resource) => resource.id === id);
              return (
                <li key={id}>
                  <div className="selected-item-title">
                    <span className="order-number">{index + 1}</span>
                    <span>{item?.title || "Unavailable resource"}</span>
                  </div>
                  <div className="selected-item-bottom">
                    <span>
                      {item ? contentLabels[item.type] : "Remove to continue"}
                    </span>
                    <div className="button-row">
                      <button
                        className="btn btn-icon btn-tiny"
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                        aria-label={`Move ${item?.title || id} up`}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        className="btn btn-icon btn-tiny"
                        disabled={index === selected.length - 1}
                        onClick={() => move(index, 1)}
                        aria-label={`Move ${item?.title || id} down`}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        className="btn btn-icon btn-tiny"
                        onClick={() =>
                          onChange(selected.filter((value) => value !== id))
                        }
                        aria-label={`Remove ${item?.title || id}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <div className="selected-note">
          Save your changes to update this room. Published changes are visible
          to buyers immediately.
        </div>
      </aside>
    </div>
  );
}
