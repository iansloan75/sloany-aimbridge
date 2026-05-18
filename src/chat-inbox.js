// Tasks queued from the Claude chat interface via the @tasks command.
// Claude appends to this array when the user types e.g.
//   @tasks weekly: finalize strategic plan #exec @Fri
// The app reads this on load and merges items into the board with source="chat".
// See CLAUDE.md for the full parsing convention.

export const CHAT_INBOX = [
  // Example — a real item added via @tasks from Claude chat:
  {
    id: "ci-demo-1",
    list: "weekly",
    title: "Finalize strategic plan",
    tags: ["exec"],
    due: "Fri",
    addedAt: "2026-05-17 from chat",
  },
];
