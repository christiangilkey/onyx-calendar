# Whiteboard API (for Claude and other agents)

A chat can show you things on an Onyx whiteboard (notes, web links, pictures and videos on this PC) without reading any of the app's code. Everything below is the whole contract. Answers are short JSON with no pretty-printing, so a call costs few tokens.

## Connect Claude Code

Settings → MCP server → **Claude Code** → **Copy the command**, then paste it into PowerShell. It is one command that adds Onyx for every project (user scope):

```powershell
claude mcp add --scope user --transport http onyx http://127.0.0.1:4747/mcp --header "Authorization: Bearer <token>"
```

- **Order.** `--header` takes several values, so it goes last, after the name and the address.
- **Token.** The button fills in your port and token. The screen shows the token hidden.
- **What a chat gets.** A connected chat can use every Onyx tool, your calendar and tasks as well as the boards, reading and changing them.
- **Restarts.** Chats already open need a restart to see Onyx.
- **Added before?** Run `claude mcp remove --scope user onyx` first.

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
- **Place and size.** `x` and `y` put the card exactly there; 0 is a place too. `w` (80–1600) and `h` (40–1600) set the size. Every card can also be resized by its corner grip in the app.
- **Changes.** One `board_update` can change several fields at once, for example `{"title": "…", "notes": "…"}`. Notes keep up to 100,000 characters; `board_read` with `full` returns them whole.
- **While the board is open.** A change made while the board is open in Onyx, even while someone is changing it there, is kept alongside theirs. Both sides merge card by card. If both change the same field of the same card, the change made in the app wins. A card deleted on either side stays deleted.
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
