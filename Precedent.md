# Precedent

A Roles role copies a Claude Code permissions block and a Kubernetes RBAC Role: a named list of rules and nothing else.

- Claude Code's `permissions` in settings.json hold `deny` and `ask` lists, such as `Bash(git push:*)` or `Read(./secrets/**)`. A Roles role is a named block of that shape over command, read, write, fetch, tool, subagent, and skill. Deny wins over ask when both match one call.
- Kubernetes RBAC: a Role is a named list of rules, and a RoleBinding gives a subject that Role. In Roles, the session's current role is the binding. cycle, lasts, and after only change which role the session holds, and add no rules of their own.
- Deviation: a role has no allow list <- anything a role neither denies nor asks about falls through to Claude Code's own permission rules
- The in-session `roles/Roles` provider copies a VS Code window's provider, which serves only that window, as totalrecall's `totalrecall/Recall` does in cmod.
