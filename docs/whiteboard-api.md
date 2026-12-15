# Whiteboard API (for Claude and other agents)

A chat can show you things on an Onyx whiteboard (notes, web links, pictures and videos on this PC) without reading any of the app's code. Everything below is the whole contract. Answers are short JSON with no pretty-printing, so a call costs few tokens.

## MCP tools (port 4747, `/mcp`, token from Settings → MCP server)

| Tool | Arguments | Returns |
| --- | --- | --- |
| `board_list` | none | `[{id,title,cards,updated}]` |
| `board_read` | `board` (id or title), `full?` | `{id,title,cards:[…],arrows:[[from,to,label?]]}`, with notes cut at 160 characters unless `full` |
| `board_add` | `board`, `card` | `{board,id}`. Put below what is there unless `x`,`y` are given; `card.after` draws an arrow from that card |
| `board_update` | `board`, `id`, `patch` | `{ok}`. The patch takes any of `title notes x y w h url src kind done minutes color` |
| `board_remove` | `board`, `id` | `{ok}`. The card's arrows go too |
| `board_ledger` | `board`, `items[]`, `heading?`, `columns?` (1–8, default 3), `chain?` | `{board,title,ids}`. Makes the board if no board has that title, and lays the items out in a grid below what is there |

## A card

```json
{"title": "…", "notes": "…"}                       // a note
{"url": "https://example.com", "title": "Spec"}    // a link card: click Open ↗ to open it in the browser
{"src": "C:\\Users\\me\\Pictures\\chart.png"}      // a picture: png jpg jpeg gif webp bmp avif svg
{"src": "D:\\clips\\demo.mp4"}                      // a video with a player: mp4 webm mov m4v ogv mkv
```

- **Kinds.** The kind comes from the fields (`url` → link, `src` → image or video). You can also set `kind` to `note`, `task`, `goal`, `idea`, `question`, `link`, `image` or `video`.
- **Titles.** With no title, a link is named after its site and a file after its file name.
- **Size.** `w` (80–1600) and `h` (40–1600) set the size. Every card can also be resized by its corner grip in the app.
- **Files.** Files stay where they are. The app shows them through its own `onyx-media:` protocol, which serves picture and video files only, and nothing is copied.
- **On the phone.** The phone shows only the pictures and videos picked or dropped on the PC by hand. Files a chat adds stay on the PC: the phone shows the card with the file name and "On your PC". The phone fetches a picked file from the PC while it can reach it, and no file goes into cloud sync.
- **Errors.** A bad address, a relative path or a missing file is refused with a one-line reason.

## Ledger example

```json
{"name": "board_ledger", "arguments": {
  "board": "Research: standing desks", "heading": "What I found", "columns": 2, "chain": false,
  "items": [
    {"title": "Best pick", "notes": "Model X: quiet motor, 10-year warranty."},
    {"url": "https://example.com/review"},
    {"src": "C:\\Users\\me\\Downloads\\desk.jpg"},
    {"src": "C:\\Users\\me\\Videos\\assembly.mp4", "title": "Assembly"}
  ]}}
```

## Without MCP: the local API

The same commands work over `POST /app/rpc` on the same port, sent with `Authorization: Bearer <token>`:

```json
{"name": "board:ledger", "args": ["Research", [{"title": "A"}, {"url": "https://example.com"}], {"heading": "Notes"}]}
```

| Name | Arguments |
| --- | --- |
| `board:list` | none |
| `board:read` | `(board, full)` |
| `board:add` | `(board, card)` |
| `board:update` | `(board, id, patch)` |
| `board:remove` | `(board, id)` |
| `board:ledger` | `(board, items, {heading, columns, chain})` |

The answer is `{"ok": true, "value": …}` or `{"ok": false, "error": "…"}`. A board open in the app shows each change at once (unless you are mid-edit on it).
