# Email compiler

The editor turns blocks into email HTML in the browser. Claude and other AI apps build templates
through the API server, which has no browser, so this folder packs the same code into one file that
the server runs with Node: `server/resources/email-compiler/compile.cjs`.

After changing anything in `lib/email-builder`, run:

    npm run build:email-compiler

and commit the new file in the server repository. `bundle.test.ts` fails when it is out of date.

- `main.ts`: reads a design from standard input, writes the result to standard output.
- `compile-design.ts`: checks the design and compiles it.
- `review.ts`: tells the AI what was changed or left out, so it can fix it.
- `dom.ts`: the few browser features that the editor's code needs.

A new block or setting also belongs in `server/resources/mcp/template-design-guide.md`, which is what the AI reads.
