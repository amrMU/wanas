# Prayer Times Working Set

This directory is the durable source of context for Wanas prayer-time work.
It exists so a new agent, contributor, or maintainer can continue the feature
without reconstructing product decisions from chat history.

Read the files in this order:

1. [GUIDELINES.md](GUIDELINES.md) — non-negotiable product and engineering rules.
2. [ARCHITECTURE.md](ARCHITECTURE.md) — boundaries, data flow, contracts, and file map.
3. [PLAN.md](PLAN.md) — delivered scope and sequenced follow-up work.
4. [ROLES.md](ROLES.md) — responsibilities and hand-off expectations.

If implementation and documentation disagree, stop and resolve the conflict.
Do not assume the code or the document is automatically correct. Preserve the
domain invariants in `GUIDELINES.md`, then update both sides in the same change.
