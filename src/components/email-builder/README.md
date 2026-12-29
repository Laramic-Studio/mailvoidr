# Email builder

The only email editor, on **Templates** and in **Campaigns**. The page around it passes an `EditorPage` (`editor-page.ts`): its name, what Save does and where Back goes.

## How an email travels

```
design_json ──parseDocument──▶ EmailDocument ──▶ canvas (React)          what you edit
                                     │
                                     └─toMjml─▶ MJML ─compileEmail─▶ HTML   what is sent
```

The canvas and the MJML draw the same email twice. If you change how a block looks in one, change the other. Sizes they share are in `LAYOUT` (`lib/email-builder/theme.ts`).

An email can also be written as HTML. The HTML is saved as
typed, and `design_json` is empty or holds the blocks it was made from (`lib/email-builder/kept-blocks.ts`), to go back to. `EmailEditor.tsx` picks the right editor and carries work from one to the other. Blocks can become HTML, but changes to the HTML never
come back into the blocks. For a bit of HTML among blocks there is the HTML block.

## Where things are

| Folder | What it does |
|---|---|
| `lib/email-builder/` | The email itself, no React: its types, reading saved designs, moving blocks, writing MJML |
| `lib/email-builder/blocks/` | One file per block: starting values and MJML |
| `hooks/email-builder/` | State: the document with undo, selection, dragging, keys, preview, upload |
| `components/email-builder/blocks/` | One file per block: how it looks on the canvas and its settings |
| `components/email-builder/canvas/` | The page you write on |
| `components/email-builder/library/` | Left panel: blocks and ready-made sections |
| `components/email-builder/settings/` | Right panel, and the fields it is made of |
| `components/email-builder/html/` | Writing HTML: the code (CodeMirror), its colours and tools |
| `components/email-builder/header/`, `preview/` | Top bar and the finished email |

Start reading at `EmailEditor.tsx` and `EmailBuilder.tsx`, then `hooks/email-builder/useEmailBuilder.ts`.

## Adding a block

1. Add its type to `lib/email-builder/types.ts` and to `LeafBlock`.
2. Create `lib/email-builder/blocks/<name>.ts` and list it in `blocks/index.ts`.
3. Create `components/email-builder/blocks/<name>.tsx` and list it in `blocks/index.ts`.
4. Add it to `lib/email-builder/library.ts`.

TypeScript points out steps 2 and 3 if you forget them.

## Templates made by an AI

Claude and other apps build the same designs through the MCP server, which runs this code in Node: see
`src/email-compiler/`. After a change to `lib/email-builder/`, run `npm run build:email-compiler` and commit
the file it writes in the server repository. A new block also belongs in the server's
`resources/mcp/template-design-guide.md` and in `BuildsTemplateDesigns`.

## Rules that keep it safe

- Marketplace templates are written by other people. A saved design only enters through `parseDocument`, which checks every value. A new kind of field may need an entry in `FIELDS` or `LIMITS` there.
- Text typed by people goes through `escapeHtml`, links through `hrefAttribute`, and formatted text through `sanitizeRichText`.
- An HTML block keeps its code as typed. It is sent through `cleanSharedHtml`, which also keeps its styles inside the block, and shown on the canvas only in `OwnHtmlFrame`.
- The preview is an iframe with `EMAIL_PREVIEW_SANDBOX`, so nothing in an email can run.

## Variables

`{{name}}` works in any text or link. The rules live in two places that must agree:
`lib/templates/placeholders.ts` (previews, and tidying what was typed) and the server's
`TemplateRenderService` (every send). A missing value uses the default, then `{{name|this}}`, then nothing.
A variable typed in the email joins the template's list when it is saved.
