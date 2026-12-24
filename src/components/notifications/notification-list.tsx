"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { displayName } from "@/lib/names";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatListTime } from "@/lib/format";
import type { DemoNotification } from "@/lib/types";

/**
 * Back-to-back messages from one person in one chat become a single row ("Sent you 3 new
 * messages."), so an active chat does not flood the list. Unread and read never mix in a row.
 */
function groupNotifications(notifications: DemoNotification[]) {
  const groups: DemoNotification[][] = [];
  for (const item of notifications) {
    const last = groups.at(-1);
    const lead = last?.[0];
    const joins = lead && item.read === lead.read && item.kind === "message" && lead.kind === "message"
      && item.actorId === lead.actorId && item.requestId === lead.requestId;
    if (joins) last.push(item);
    else groups.push([item]);
  }
  return groups;
}

export function NotificationList() {
  const { state, currentUser, unreadCount, markNotificationsRead } = useDemo();
  const [show, setShow] = useState<"all" | "unread">("all");
  const notifications = state.notifications
    .filter((item) => item.recipientId === currentUser.id && (show === "all" || !item.read))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  const groups = groupNotifications(notifications);

  return (
    <div className="screen-stack narrow-feed">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Your activity</p>
          <h1>Notifications</h1>
          <p className="page-subtitle">
            {unreadCount ? `${unreadCount} unread updates` : "You are up to date."}
          </p>
        </div>
        <div className="notifications-actions">
          <div className="segmented-control" aria-label="Show notifications">
            {(["all", "unread"] as const).map((value) => (
              <button
                aria-pressed={show === value}
                className={show === value ? "segment is-selected" : "segment"}
                key={value}
                onClick={() => setShow(value)}
                type="button"
              >
                {value === "all" ? "All" : "Unread"}
              </button>
            ))}
          </div>
          <Button disabled={!unreadCount} onClick={() => markNotificationsRead()} type="button" variant="quiet">
            <CheckCheck size={15} /> Mark all as read
          </Button>
        </div>
      </section>
      {groups.length ? (
        <section className="surface-list" aria-label="Your notifications">
          {groups.map((group, index) => {
            const item = group[0];
            const href = item.kind === "reply" ? `/requests/${item.requestId}` : `/chats/${item.requestId}`;
            const request = state.requests.find((entry) => entry.id === item.requestId);
            const course = state.courses.find((entry) => entry.id === request?.courseId);
            const actor = state.students.find((student) => student.id === item.actorId);
            return (
              <Link
                className={`surface-row notification-surface-row${item.read ? "" : " is-unread"}`}
                href={href}
                key={item.id}
                onClick={() => markNotificationsRead(group.map((entry) => entry.id))}
                style={{ "--i": index } as CSSProperties}
              >
                <Avatar name={actor ? displayName(actor) : "Openhour"} photo={actor?.photo} />
                <span className="surface-row-copy">
                  <span className="surface-row-top">
                    <strong>{actor?.id === currentUser.id ? "You" : actor ? displayName(actor) : "Openhour"}</strong>
                    <span className="surface-row-when">
                      <time>{formatListTime(item.createdAt)}</time>
                      {!item.read ? <span className="unread-dot" aria-label="Unread" /> : null}
                    </span>
                  </span>
                  <span className="surface-row-message">
                    {group.length > 1 ? `Sent you ${group.length} ${item.read ? "" : "new "}messages.` : item.text}
                  </span>
                  <span className="surface-row-meta">
                    {course ? <span className="surface-course">{course.code}</span> : <span>Course help</span>}
                    <span aria-hidden="true">·</span>
                    <span className="surface-meta-title">{request?.title ?? "Request update"}</span>
                  </span>
                </span>
              </Link>
            );
          })}
        </section>
      ) : (
        <div className="empty-state">
          <span className="empty-icon"><Bell size={20} /></span>
          {show === "unread" ? (
            <>
              <h2>No unread notifications</h2>
              <p>You are up to date.</p>
            </>
          ) : (
            <>
              <h2>No notifications yet</h2>
              <p>New replies and messages appear here.</p>
              <Link className="text-link" href="/">Browse requests</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
