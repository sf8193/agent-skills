---
name: design-converge
description: Converge on a design before building a non-trivial change. Get the high-level data flow agreed first, then list every open case as a decision with its code trace, options and tradeoffs, and settle them one by one, leaves first. Judge each decision against the user's code rules. One audit at the end, a decisions log, and a handoff with a step plan for /verified-steps. Use it when the user wants to redesign or rethink something, asks "how should we…", "what's the right design", "let's talk through…", or wants to fix a class of recurring bugs. Use it for any larger or open-ended feature, and for any design question that will turn into a build, even if the user doesn't name the skill. Not for mechanical work (cleanups, renames) or small fixes.
---

# Design converge

The top-level data flow of a feature is usually easy and right the first time. What takes the time is the cases around it: failures, races, odd inputs. Designs go wrong when those cases are met late (in an audit) and each fix adds a new mechanism that the next audit attacks. This skill meets them early, one at a time, each as a small decision the user can make.

Keep everything in one working folder (a wiki or project folder, not `/tmp`). The user makes the decisions and every round respects them.

**Announce it** in one line when you start: "Using design-converge: <why>".

## 0. Rules before design
Write these at the top of the design doc, and repeat them in every builder and reviewer brief:
- **The user's one-line model** of the feature, in their words. If they haven't given one, ask. Never invent it.
- **The code rules.** Read the user's code rules now (their CLAUDE.md or AGENTS.md Code Rules, following any `@` include; else `rules/code-rules.md` in the agent-skills repo). Link the file in the doc. Every decision below is judged against them by their bold names (one owner per fact, no impossible-state code, decide then act, deep modules, and so on), not at the end.
- **A line budget** for production code, derived from the model. Compare each decision against it.
- **A fact table**: every fact the design keeps, with exactly one owner.
- **Constraints** the code can't tell you (rate limits, what is handled manually, what must not be in the money path). Ask for them. Keep a **rejected-ideas list**.
- **Read the project's decisions doc first.** Do not reopen what it lists as decided.

## 1. High-level data flow first
Draw the happy path as 3 to 5 pieces and arrows (a Mermaid `.mmd` file, see `explain-code`). Walk one real example through it. Get the user's yes. No cases yet. This step should be quick. If it isn't, the model in section 0 is wrong, so fix that first.

## 2. List the decisions, as a tree
Enumerate every case from the real code: normal paths, races, failures, partial states, odd inputs, crash points. Run a branch-by-branch pass over the functions involved and map each branch to a case, or mark it UNCOVERED. Ambiguous input? Ask which one before going on.

Break the cases into a tree of subproblems. A leaf is one question about one event ("a wire is rejected after the quote is saved"). A parent is where leaves meet (the hand-off between two of them). List the tree, then work it **bottom up**: leaves that share a fact come first, so the fact gets its one owner before anything depends on it.

Each leaf gets a decision entry with:
1. **The case**, with one real example and numbers.
2. **What the code does today**, with file:line, and its **legacy twin**: the existing path that does the same job for another case. Copy its shape unless there is a reason not to.
3. **Does an existing path, a page or a human already cover it?** If yes, the answer is "no code". You settle that yourself and log it. Do not ask the user what the code answers.
4. **Options with tradeoffs**: lines of code, which code rules each fits or breaks, what each fails to handle. At most three. Your pick is marked.
5. **Real path.** A new mechanism, guard, retry, page or error needs a traced path from outside input (a bank, a provider, config, stored data). If you can't cite one, leave it out.

## 3. Settle them one at a time
Take the leaves in order. For each, trace the code first, all the way to the last state and ledger entry it touches (not just the first transition), then write the contract: **Before / After / Fails**, with the real example. Ask the user only about what code cannot answer: business rules, provider facts, money amounts, product tradeoffs. Present with `explain-code` and number the decisions. Log each answer in `decisions.md` (the decision, the option rejected, the date, who decided). Pin behavior you aren't sure is wrong rather than "fixing" it.

At each parent, check the hand-offs: what runs next after this leaf's last step (a desk, a job, a webhook), and does it still make sense?

## 4. Assemble and audit once
Write the design doc: the data flow, the decision table (today's site, new home, lines), rollout, out of scope, and the claim the design makes ("fixes class X, not Y"). Then one fresh agent audits the assembled design against every case, with a verdict per case: **same / fixed / changed (intentional) / out of scope / REGRESSION / GAP**, and the code path for each problem. Run the `error-census` skill on it if it adds an error return, guard, retry or page.

Each finding goes back to its leaf and is answered by the same questions as section 2, starting with "is it already covered?". A fix that adds more lines than it removes goes to the user first. Re-audit only for a blocker. **Surface after one audit round** if findings still add mechanism: say why it keeps happening and propose the simpler cut.

## 5. Peer critique, in writing
Use a peer with different context: a live session that owns the related code, else a fresh agent told to "find what's wrong with this design; ground every claim in the code". The exchange lives in an append-only `discussion.md` with numbered turns (see `templates/discussion.md`). Nothing counts as decided until the user signs off.

## 6. Converged when
- the audit shows 0 regressions and 0 gaps;
- every decision names the code rules it fits, and none breaks one without the user's sign-off;
- the user has decided each intentional change;
- the design stays within the constraints (re-check each at the end of the doc) and within the line budget, or the user accepted the overrun in the log.

## 7. Handoff
Write `HANDOFF.md` so a fresh session can continue without the conversation: a TL;DR, the design in brief, the constraints and rejected ideas, the decisions log, the open items, how to reach the peer, the file index. End it with a **proposed step plan** (steps that can each be committed, with exit criteria), the input to `/verified-steps`. Copy the folder somewhere durable and point memory at it.

## Engine notes (Claude Code and Codex)
- **Spawning a fresh agent:** in Claude Code, use the Agent tool. In Codex, use its sub-agent tool if available; otherwise run `codex exec --skip-git-repo-check -C <reviewer-worktree> "<brief>"` and read its final message.
- **Cross-engine review works best:** a reviewer from the other engine shares the fewest assumptions with the builder.
