---
name: friction-sweep
description: Mine many past agent sessions (Claude Code or Codex) for recurring friction and return a ranked list with the user's verbatim quotes and a suggested fix for each. Also runs in a short recent mode over the last few hours of live hydra threads (the slowdown-review schedule). Use when the user asks "what can be improved", "where do my agents waste time", "what keeps going wrong", or wants a periodic sweep across sessions. Not for one session (use retro). Proposes only, never applies a change.
---

# Friction sweep

Goal: find what repeatedly costs the user time across sessions, in three groups, and rank it.

1. **Agent use.** Avoidable questions to the user, repeated corrections, "why did you do X", re-explained context, killed or restarted sessions.
2. **Process.** Steps done by hand again and again, waits on CI or review, things the user must remind every session.
3. **Code.** Areas reopened repeatedly, the same bug fixed twice, tests the agent works around.

## 1. Scope (ask nothing you can look up)

Find the sessions yourself. Claude: `~/.claude/projects/*/*.jsonl`. Codex: `~/.codex/**/rollout-*.jsonl`. Filter by file mtime to the window the user gave (default 30 days). State how many sessions you found and the folders. Skip subagent sidechains (extract.py already does).

## 2. Pilot first

Run steps 3 to 6 on the 10 largest sessions only. Report the finding count and the top 5, and ask before running the full sweep. Sessions are large (the 10 biggest were ~470k tokens untrimmed), so set `TRIM=400` when extracting; that keeps the user's words whole and cuts assistant turns to 400 characters.

## 3. Extract

`python3 extract.py <session.jsonl> > $SCRATCH/batches/<n>.md`, grouping sessions into batches of about 200k characters. extract.py keeps user and assistant words and tool-call names. It drops tool output and the user's answers to multiple-choice prompts, so note that as a blind spot in the report. Hydra sessions are mostly loop prompts and compaction summaries under USER; the operator speaks as `## SAM.FELDER` (the hydra sender name). Keep only those blocks and the assistant turn before each: on the 10 largest sessions that cut 7.7M characters to 1.4M.

## 4. Label (Sonnet, parallel, one per batch)

Each agent reads one batch and returns JSON findings: `{batch, session, group, theme (3-6 words), quote, what_happened (one sentence), fix_kind ("rule" | "skill" | "code" | "process")}`. The `quote` is the user's words, verbatim and contiguous. The signal is the user pushing back, repeating himself or herself, or doing by hand what an agent could do. No quote, no finding. No speculation about causes.

## 5. Verify

`python3 verify.py findings.json $SCRATCH/batches > verified.json`. It drops any finding whose quote is not in the cited batch, and any finding whose quote looks like a credential (API key, token, private key). Transcripts contain pasted secrets; never put one in a report. Report how many it dropped.

## 6. Rank and report

Cluster the verified findings with one Sonnet agent: give it the verified list (short records, cheap) and ask it to group by root pattern, not wording, and to name each cluster in 3 to 6 words. Labelling agents invent a different theme per finding, so merging by exact theme text finds nothing. Rank by number of distinct sessions, then by quote count. Report the top 10 as one block each: theme, sessions, count, 2 to 3 quotes, suggested fix (kind and one sentence). Say counts are lower bounds. Mark any fix you did not check against the code or config as "unverified". Propose only. Apply nothing without approval.

## Recent mode (scheduled, last few hours)

Use it when the message gives a window in hours and a list of live hydra sessions (the `slowdown-review` schedule does). It replaces steps 1 to 6: no pilot, no subagents.

1. For each listed session, read its thread for the window with fetch_messages (chat_id = the channel and `thread_ts` from its link, as `<channel>:<thread_ts>`), and peek_session to see what it is doing now.
   Then read its transcript for the window: `SINCE=<window start, UTC ISO> TRIM=400 python3 extract.py <file>`. The file is `~/.claude-slack/projects/*/<claudeSessionId>.jsonl`, with `claudeSessionId` from the session's entry in `~/.claude/channels/slack/sessions.json`. Each turn shows its time, so a long gap between turns is a wait. An `agy` session has no reader yet: use its thread only and say so.
   Check every hydra warning (silent session, delivery rejected) against what happened next in the thread before counting it. A reply that follows is no slowdown.
2. Look for minutes lost: a command retried, a wait on CI or a login, work reverted and redone, a question the user answered twice, a correction from the user, a worker blocked on another session.
3. Pick the one or two slowdowns that cost the most. Find the skill, rule, memory, script or hydra code that let each happen, and read it. Don't guess.
4. Post at most 6 lines: per slowdown, the session, minutes lost, the cause with its file, and the smallest edit that prevents it. End with a numbered decision per fix, `[pick: yes]`. If nothing cost more than 10 minutes, post nothing.
5. Propose only. Post [done] when finished.
