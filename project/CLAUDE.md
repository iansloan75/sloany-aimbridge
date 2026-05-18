# Captain Sloan Tasks — project instructions

This project is a personal task tracker at `Captain Sloan Tasks.html`.

## Adding tasks from chat (`@tasks` command)

The user often invokes Claude on mobile while traveling and wants to add tasks to the tracker WITHOUT opening the app. When the user's message contains a line starting with `@tasks`, you MUST add the task by editing `chat-inbox.js`.

### Syntax

```
@tasks <horizon>: <title> [#tag …] [@due]
```

- `<horizon>` is one of: `daily` / `weekly` / `monthly` / `quarterly` (also accept `strategic` as an alias for quarterly, and single-letter shortcuts `d` / `w` / `m` / `q` / `s`)
- `<title>` is everything after the colon up to the first `#tag` or `@due` token
- `#tag` — zero or more inline tags. Valid tags: `ops`, `team`, `finance`, `growth`, `exec`, `personal`, `review`. Ignore unknown tags silently.
- `@due` — optional due date hint. Accept anything (e.g. `@Fri`, `@today`, `@May28`, `@2026-06-01`). Pass through as a string.

If the user writes a vague invocation like `@tasks finalize the deck` with no horizon, default to `daily`.

### What to do

1. Read `chat-inbox.js`. It exports `window.CHAT_INBOX = [...]`.
2. Append a new object: `{ id: "ci-<timestamp>", list, title, tags: [...], due: <string|null> }`.
3. Save the file.
4. Confirm to the user in chat with one short line: e.g. "Added to **Weekly**: Finalize strategic plan — tagged Exec, due Fri."
5. DO NOT open the HTML file. DO NOT call `done` or the verifier. The user is on mobile — they just want a confirmation. They'll see the new task next time they open the app.

### Multiple tasks in one message

If the user includes several `@tasks` lines, process each one and confirm them as a short list.

### Example

User: `@tasks weekly: finalize Q3 strategic plan #exec @Fri`

You: edit `chat-inbox.js` to append `{ id: "ci-1234567890", list: "weekly", title: "finalize Q3 strategic plan", tags: ["exec"], due: "Fri" }` and reply "✓ Added to **Weekly**: finalize Q3 strategic plan — tagged Exec, due Fri."

## Other notes

- The tracker is a prototype with in-memory state. The chat inbox is the one piece that persists across sessions (since you edit it on disk).
- The user's boss is **Eric Ettlin**. The "Generate draft" feature in the Completed view writes wrap-up emails addressed to him.
- Three aesthetics live in the Tweaks panel: Workshop (dark), Daylight (light), Daylight Tinted (light w/ color-coded columns — DEFAULT), Notebook (warm/serif). Don't change defaults without being asked.
