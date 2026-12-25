"use client";

import { useCallback, useRef, useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useDismiss } from "@/components/ui/use-dismiss";

/** The ⋯ menu on your own chat message or reply: Edit (text only) and Delete, which asks once to confirm. */
export function MessageMenu({
  align = "end",
  canEdit,
  onDelete,
  onEdit,
}: {
  align?: "start" | "end";
  canEdit: boolean;
  onDelete: () => void;
  onEdit: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [below, setBelow] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    setConfirming(false);
  }, []);
  useDismiss(open, close, anchorRef);

  return (
    <span className="reaction-anchor" ref={anchorRef}>
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Message options"
        className="react-button"
        onClick={(event) => {
          if (open) return close();
          // In a chat, open upward unless the message is near the top. Elsewhere, drop below
          // the button unless it is near the bottom of the window.
          const box = event.currentTarget.getBoundingClientRect();
          const area = event.currentTarget.closest(".conversation-messages");
          setBelow(area ? box.top - area.getBoundingClientRect().top < 100 : (event.currentTarget.closest("main")?.getBoundingClientRect().bottom ?? window.innerHeight) - box.bottom > 170);
          setOpen(true);
        }}
        type="button"
      >
        <MoreHorizontal size={16} />
      </button>
      {open ? (
        <span className={`message-menu is-${align}${below ? " is-below" : ""}`} role="menu">
          {confirming ? (
            <>
              <span className="message-menu-title">Delete this message?</span>
              <button
                className="is-danger"
                onClick={() => {
                  onDelete();
                  close();
                }}
                role="menuitem"
                type="button"
              >
                <Trash2 size={14} /> Delete
              </button>
              <button onClick={() => setConfirming(false)} role="menuitem" type="button">
                Cancel
              </button>
            </>
          ) : (
            <>
              {canEdit ? (
                <button
                  onClick={() => {
                    onEdit();
                    close();
                  }}
                  role="menuitem"
                  type="button"
                >
                  <Pencil size={14} /> Edit
                </button>
              ) : null}
              <button className="is-danger" onClick={() => setConfirming(true)} role="menuitem" type="button">
                <Trash2 size={14} /> Delete
              </button>
            </>
          )}
        </span>
      ) : null}
    </span>
  );
}
