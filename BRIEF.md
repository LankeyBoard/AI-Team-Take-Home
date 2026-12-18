# Take-Home Brief: Notifications for an AI Agent

**Time:** about 60 minutes. Please stop at the hour.
**Language:** Python or TypeScript. Both skeletons are provided.
**AI assistance:** Allowed, and we expect it. You own every line you submit. In the interview we will ask you to explain it live, so use AI the way you would on the job.

## Context
The business context is wealth management market alerts. An LLM agent in our product monitors client portfolios and market events and needs to notify staff through a downstream service that is unreliable. The channels are:
- `alerts`: margin calls, failed trades, breached limits. Must be delivered and must not be duplicated. People act on these at 3am.
- `ops`: settlement and reconciliation notices, end-of-day job status. Should be delivered; a short delay is acceptable.
- `general`: daily market commentary and chatter. Best effort.
 You are building the part of the system that sits between the agent and that service, exposed to the agent as MCP tool(s).

The skeleton has a working MCP server with a single `hello` tool, there only to show what a tool looks like. It also has a flaky downstream client (`flaky_send`), an injectable clock and a seeded RNG. Read `downstream.py` to see how the service can fail.

## The task
Design and build the MCP tool(s) an agent needs to send notifications dependably.

**Some Considerations:**
- how failures are handled and what the agent is told about them
- what "dependable" means for each kind of message
- how repeat and concurrent calls behave

**Things we know about the platform, and things we don't:**
- Agent tool calls have a timeout. We think it is around 10 seconds, but it may differ between agent runtimes.
- Agents sometimes retry a tool call on their own, and sometimes loop.
- Some channels carry things people act on at 3am, and some carry chatter.
- We have not decided how many instances of this service will run.
- Anything not listed here is unspecified. You may email questions, or note your question and assumed answer.

## Completion
Make the repo public and share it with the team at least 2 days before your interview.

## Scope
Out of scope: databases, queues, auth, UI, deployment. In-memory state is fine, and you should say what you would use instead. Extra scope earns no extra credit. We would rather see a smaller, well-reasoned solution than a large one.

## Interview
Expect to walk through your code, defend your choices, and make a small change or two live, such as a new requirement or a failing test to diagnose.
