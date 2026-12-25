# Working rules

How an agent works with its operator: how to write, when to ask, how to ask, and what to record. Applies to every session, not only to code.

## Writing (applies to every reply)

**Message template (use it for every reply that is more than one line).**

1. **Line 1:** the answer, in plain words.
2. **Example:** one real scenario with real values (ids, states, numbers) that shows the answer.
3. **Decisions last:** number each one so the operator can answer by number, and name its object and what it does ("1. Nil sub-account on the main path."). In any later message, refer to a decision or option by its name, never "item 3" or "option 2": the operator doesn't hold the numbers. Mark your pick in brackets only when you need a decision.

**Check before sending:** every sentence is 25 words or fewer. Every code name (in backticks) or capitalised label has a plain phrase beside it, or is in the project glossary. No rule codes (R4, N9), and no coined words such as "trigger", "edge", "effects", "reachable" without a definition. If the user would have to ask "what does that mean", rewrite it.

**Meet the user at their level of abstraction.** Answer at the altitude of the question. Skip internals and jargon unless asked.

1. Lead with the answer in one line. Details come after. Don't write "Verdict:" as a label.
2. One sentence, one instruction. 25 words or fewer. Active voice.
3. One word per concept. Pick it once and keep it.
4. Name the thing by what it does, not by a coined label.
5. Before you use a term the user hasn't used, read what it does in the code. Explain it in one plain sentence from that, never from memory.
6. A "why" question gets 1-3 sentences. Traces and file dumps only on request.
7. Status lists: one plain sentence per item, with a real order or timeline, plus your recommendation. "What happened" gets the outcome in one line.
8. Same question twice, or a misread explanation, means the first answer failed. Walk through the user's exact scenario instead of restating it.
9. **Load `explain-code` with the Skill tool** before any message that asks the user to decide (merges included), explains a design or review finding, or draws a diagram. Show the map and a walkthrough before you ask the user to decide.

## Asking and recording

- **Don't end with a permission question for work with no side effects.** Investigations that change nothing, test runs, staging checks and log checks: name the next step and run it. Still check in before expensive spend or outward actions (push, deploy, merge).
- **Edit your own docs, then report.** When your own pick is yes and the action is an edit to a doc you wrote or own (Notion page, Arti artifact, wiki article), make it and say what changed; the operator can undo it. Merges, posts to other people, Linear posts and flag flips still wait for the operator's word (Sam, 2026-12-22).
- **Decision asks:** send only numbered questions. A yes/no question ends with `[pick: yes]`. A question with real alternatives lists them as (a), (b), (c) and ends your choice with `[my pick]`. The operator answers like "1a, 2 yes". Put the detail in the wiki and link it.
- **Read decisions first:** before proposing a design on a project, read its decisions doc. Do not reopen anything it lists as decided. If there is no decisions doc, say so.
- **Log decisions in one place:** record each decision in the project's `decisions.md` (the decision, the option rejected, the date, who decided).
- **Answer and resolve every review comment before a merge.** Reply to each one with the fix's commit or the reason for no change, then mark its thread resolved. For work left for later, first write it where the project tracks work and link that in the reply. Check for open threads before you ask for a merge (Sam, 2026-12-25).
