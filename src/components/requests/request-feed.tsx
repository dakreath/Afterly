"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { ArrowUpRight, MessageSquareText, Search } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { displayName } from "@/lib/names";
import { Avatar } from "@/components/ui/avatar";
import { formatListTime } from "@/lib/format";
import { replyCount } from "@/lib/replies";
import { CoursePicker } from "@/components/ui/course-picker";

export function RequestFeed() {
  const { state, currentUser } = useDemo();
  const [query, setQuery] = useState("");
  const [courseId, setCourseId] = useState("all");
  const [status, setStatus] = useState<"open" | "all" | "resolved">("open");

  const visibleRequests = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return [...state.requests]
      .filter((request) => status === "all" || request.status === status)
      .filter((request) => courseId === "all" || request.courseId === courseId)
      .filter((request) => {
        if (!normalizedQuery) return true;
        const course = state.courses.find((item) => item.id === request.courseId);
        return `${request.title} ${request.body} ${course?.code ?? ""}`
          .toLowerCase()
          .includes(normalizedQuery);
      })
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }, [courseId, query, state.courses, state.requests, status]);

  const filtered = query.trim() !== "" || courseId !== "all" || status !== "open";

  function clearFilters() {
    setQuery("");
    setCourseId("all");
    setStatus("open");
  }

  const openCount = state.requests.filter((request) => request.status === "open").length;

  return (
    <div className="screen-stack">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Peer course help</p>
          <h1>Requests</h1>
          <p className="page-subtitle">
            Ask a question or help a student work through one.
          </p>
        </div>
        <Link className="button button-primary" href="/ask">
          <span>Ask for help</span>
          <ArrowUpRight size={18} />
        </Link>
      </section>

      <div className="feed-stack">
        <section className="feed-toolbar" aria-label="Filter requests">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search requests</span>
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search course questions"
              value={query}
            />
          </label>
          <CoursePicker
            className="feed-course-picker"
            courses={state.courses}
            onValueChange={setCourseId}
            placeholder="All courses"
            includeAll
            value={courseId}
          />
          <div className="segmented-control" aria-label="Request status">
            {(["open", "all", "resolved"] as const).map((value) => (
              <button
                aria-pressed={status === value}
                className={status === value ? "segment is-selected" : "segment"}
                key={value}
                onClick={() => setStatus(value)}
                type="button"
              >
                {value === "open" ? "Open" : value === "all" ? "All" : "Resolved"}
              </button>
            ))}
          </div>
        </section>

        <div className="feed-summary">
          <span>{status === "open" ? `${openCount} open requests` : `${visibleRequests.length} requests`}</span>
          <span>All students can reply</span>
        </div>

        {visibleRequests.length ? (
          <section className="surface-list" aria-label="Course help requests">
          {visibleRequests.map((request, index) => {
            const course = state.courses.find((item) => item.id === request.courseId);
            const author = state.students.find((student) => student.id === request.authorId);
            const name = request.authorId === currentUser.id ? "You" : displayName(author);
            return (
              <Link
                className="surface-row"
                href={`/requests/${request.id}`}
                key={request.id}
                style={{ "--i": index } as CSSProperties}
              >
                <Avatar name={displayName(author)} photo={author?.photo} />
                <span className="surface-row-copy">
                  <span className="surface-row-top">
                    <strong>{name}</strong>
                    <time>{formatListTime(request.updatedAt)}</time>
                  </span>
                  <span className="surface-row-message is-question">{request.title}</span>
                  <span className="surface-row-meta">
                    <span className="surface-course">{course?.code ?? "Course"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{replyCount(request.replies)} {replyCount(request.replies) === 1 ? "reply" : "replies"}</span>
                    {request.status === "resolved" ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Resolved</span>
                      </>
                    ) : null}
                  </span>
                </span>
              </Link>
            );
          })}
        </section>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><MessageSquareText size={20} /></span>
            <h2>{filtered ? "No requests match" : "No open requests right now"}</h2>
            <p>
              {filtered
                ? "Try another course or search, or post a question of your own."
                : "Be the first to ask. Classmates will see your question here."}
            </p>
            {filtered ? (
              <button className="text-link" onClick={clearFilters} type="button">Clear filters</button>
            ) : (
              <Link className="text-link" href="/ask">Ask for help</Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}