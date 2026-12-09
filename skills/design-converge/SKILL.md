---
name: design-converge
description: Converge on a design before building a non-trivial change. Agree the data flow, break the problem into a tree of subproblems and align on that tree with the user, then solve the leaves bottom-up, one decision at a time, each judged against the user's code rules and mapped to existing code. One audit at the end, a decisions log, and a handoff with a step plan for /verified-steps. Use it when the user wants to redesign or rethink something, asks "how should we…", "what's the right design", "let's talk through…", or wants to fix a class of recurring bugs. Use it for any larger or open-ended feature, and for any design question that will turn into a build, even if the user doesn't name the skill. Not for mechanical work (cleanups, renames) or small fixes.
---

# Design converge

The top-level data flow of a feature is usually easy and right the first time. The time goes into the cases around it: failures, races, odd inputs. A design goes wrong when those cases are met late, in an audit, and each fix adds a new mechanism that the next audit attacks. A good design is the existing parts of the system composed with as little new as possible. This skill breaks the problem into small pieces, settles each against the code, and composes them.

Keep everything in one working folder (a wiki or project folder, not `/tmp`). The user makes the decisions. Every round respects them.

**Announce it** in one line when you start: "Using design-converge: <why>".

## 0. Setup
Write at the top of the design doc, and repeat in every builder and reviewer brief:
- **The user's one-line model** of the feature, in their words. If they haven't given one, ask. Never invent it.
- **The code rules.** Read the user's code rules now (their CLAUDE.md or AGENTS.md Code Rules, following any `@` include; else `rules/code-rules.md` in the agent-skills repo) and link the file. Every decision is judged against them by their bold names.
- **A line budget** for production code, derived from the model.
- **Constraints** the code can't tell you (rate limits, what is handled manually, what must stay out of the money path), and a **rejected-ideas list**.
- **Read the project's decisions doc first.** Do not reopen what it lists as decided.

## 1. Sketch the data flow
The happy path in 3 to 5 pieces with arrows (a `.mmd` file written with the Write tool, see `explain-code`). Walk one real example with numbers. The user says yes. No failure cases yet. If this step is slow, the model in step 0 is wrong, so fix that first.

## 2. Break it into a tree, and align on it
Cut the problem three ways:
- **By lifecycle:** the stages of the main object (create, fund, send, settle, fail, return, cancel).
- **By outside boundary:** each system we talk to. Each is a piece with its own contract.
- **By shared fact:** each stored fact is a piece, with exactly one owner.

**Ownership page (one page, agreed with the user with the tree).** A diagram plus a table with a row per part (for example Payment, Execution, the service we call, the outside provider). Each row lists the facts that part owns and what crosses to its neighbours, with a one-line contract. Every leaf must fit inside it. A leaf that needs a part to own a new fact stops, and the page changes first, with the user's OK.

A leaf is the smallest piece. A parent is leaves joined. Next to each leaf, name **what already does this job** in the code (its legacy twin) and where the new feature differs. Most leaves differ in nothing. List the tree and **get the user's agreement on it before solving anything**: they add, merge or drop pieces. A wrong tree costs more than a wrong answer.

## 3. Solve the leaves bottom-up, one at a time
Leaves that share a fact come first, so the fact gets its owner before anything depends on it. For each leaf:
1. **Contract:** what goes in, what comes out, what it promises.
2. **Existing path:** the code that does the same job (file:line). Copy its shape unless there is a reason not to.
3. **The four questions,** asked of every message, call or job: what if it arrives **late, twice, never, or with a different amount**? Each answer is one of: an existing path covers it (name it), a human page covers it, or a new rule.
4. **Evidence for amounts.** For every amount that crosses a boundary (to or from a bank or provider) name the evidence of the real amount: a legacy record, a sandbox run or the provider's docs. The code alone is never evidence of what a provider does with money. No evidence means it goes on an "unknown, build gate" list, never under "covered."
5. **Real path.** A new rule, guard, retry, page or error needs a traced path from outside input (a bank, a provider, config, stored data). If you can't cite one, leave it out.
6. **Trace to the end,** to the last state and ledger entry the case touches, not only the first transition.

Settle yourself everything the code answers, and log it. Ask the user only what the code cannot answer: business rules, provider facts, money amounts, real tradeoffs. Each decision has at most three options with tradeoffs (lines, which code rules each fits or breaks, what it fails to handle) and your pick. Present with `explain-code`, numbered. Log each answer in `decisions.md` (the decision, the option rejected, the date, who decided). Pin behavior you aren't sure is wrong rather than "fixing" it.

## 4. Compose upward
At each parent, check every **joint**: two pieces may meet only through one stored fact with one owner, or one event. If you can't name what crosses, they are coupled, so redesign. A hidden shared effect (one piece changing numbers another piece reads) is a defect. Also check what runs next after each leaf's last step (a desk, a job, a webhook) and that it still makes sense.

## 4b. Check against the ownership page
Re-read the page against the composed design: no fact has two owners, and every crossing is the contract on the page.

## 5. Assemble and audit once
Write the design doc: the flow, a piece table (contract, owner of each fact, lines), rollout, what is out of scope, and the claim the design makes ("fixes class X, not Y"). Run the `error-census` skill if it adds an error return, guard, retry or page. Then one fresh agent audits the assembled design against every case, with a verdict each (**same / fixed / changed (intentional) / out of scope / REGRESSION / GAP**) and the code path for each problem.

Each finding goes back to its leaf and is answered by the step 3 questions, starting with "is it already covered?". A fix that adds more lines than it removes goes to the user first. Re-audit only for a blocker. **Surface after one audit round** if findings still add mechanism: say why it keeps happening and propose the simpler cut.

## 6. Peer critique (when a peer exists)
A live session that owns the related code, else a fresh agent told to "find what's wrong with this design; ground every claim in the code". The exchange lives in an append-only `discussion.md` with numbered turns (see `templates/discussion.md`). Nothing counts as decided until the user signs off.

## 7. Converged when
- the audit shows 0 regressions and 0 gaps;
- every decision names the code rules it fits, and none breaks one without the user's sign-off;
- the user has decided each intentional change;
- the design is within the constraints (re-checked at the end of the doc) and the line budget, or the user accepted the overrun in the log.

## 8. Handoff
Write `HANDOFF.md` so a fresh session can continue without the conversation: a TL;DR, the design in brief, the constraints and rejected ideas, the decisions log, the open items and build gates, how to reach the peer, the file index. End it with a **proposed step plan** (steps that can each be committed, with exit criteria; each leaf is a candidate step), the input to `/verified-steps`. Copy the folder somewhere durable and point memory at it.

## Engine notes (Claude Code and Codex)
- **Spawning a fresh agent:** in Claude Code, use the Agent tool. In Codex, use its sub-agent tool if available; otherwise run `codex exec --skip-git-repo-check -C <reviewer-worktree> "<brief>"` and read its final message.
- **Cross-engine review works best:** a reviewer from the other engine shares the fewest assumptions with the builder.
