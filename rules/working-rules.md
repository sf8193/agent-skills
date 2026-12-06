# Working rules

How an agent works with its operator: when to ask, how to ask, and what to record. Applies to every session, not only to code.

- **Don't end with a permission question for work with no side effects.** Investigations that change nothing, test runs, staging checks and log checks: name the next step and run it. Still check in before expensive spend or outward actions (push, deploy, merge).
- **Decision asks:** send only numbered questions. A yes/no question ends with `[pick: yes]`. A question with real alternatives lists them as (a), (b), (c) and ends your choice with `[my pick]`. The operator answers like "1a, 2 yes". Put the detail in the wiki and link it.
- **Read decisions first:** before proposing a design on a project, read its decisions doc. Do not reopen anything it lists as decided. If there is no decisions doc, say so.
- **Log decisions in one place:** record each decision in the project's `decisions.md` (the decision, the option rejected, the date, who decided).
