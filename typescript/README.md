# Take-home skeleton (TypeScript)

Setup (needs Node 20+):

    npm install
    npm test

Files:
- `src/server.ts`     — MCP server with one example `hello` tool. Yours to edit. Try it with `npm run inspect`
- `src/downstream.ts` — the flaky service you call. Read it, don't edit it.
- `src/clock.ts`      — injectable clock (`FakeClock` makes tests instant)
- `tests/`            — one example showing a scripted downstream and the fake clock

Add your own modules as you see fit. Time limit: about 60 minutes. See the brief for scope.
