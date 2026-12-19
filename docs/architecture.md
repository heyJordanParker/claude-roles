# How it works

Roles is one mod that runs inside every Claude Code session. It has no program: a role is its rules, and each session applies its own role's rules itself.

```text
Claude Code
└── the Roles mod                 src/, registered by hooks/register.ts
    │  holds the role of the session and of each subagent (src/role-state.ts)
    │  switches roles: commands, shift+tab, Skills, Agents, transitions, lasts: turn
    │  decides each tool call against the current role's rules (cmod's permissions job)
    │  gives Claude the role's rules (cmod's prompt job)
    │  provides roles/Roles in its own session, for cmod-claude-code's pill and Roles view
    │  draws its own Role widget and Roles view only while cmod-claude-code is not loaded
    │  answers rulebook's Check with the rules outside each agent's role
    │
    └─ reads the role files (cmod's fs.find) and each Agent's and Skill's roles.role metadata (agents.list, skills.list), src/reader.ts
```

## Why one part

Roles 3.x had a `claude-roles` program, one copy for the computer, that ran TypeScript hook scripts and answered `roles/Roles` by asking every session. Each session start, role switch, or read told every session to read again, so N sessions made N x N calls, up to 28,594 a minute on a reload. Roles 4.0.0 drops the program and the hook scripts: a role is a named list of deny and ask rules, as a Claude Code permissions block or a Kubernetes RBAC Role is, and nothing in Roles crosses sessions.

## Where the role lives

The mod keeps the role of the session and of each subagent in cmod's `session` state. It comes back on `--resume`, and a fork of the conversation starts with it. The same state keeps each role entered, with what entered it, for the `entries` method of the API.

## Gates and rules

The mod's state holds the role of the session and of each subagent. cmod's `permissions` job reads the rules from that state before every call, so a rule applies only while its role is the caller's role. A rule's `!` patterns are cmod's own, so a role file writes what cmod's permissions write. A `deny` rule that names a `tool`, a `subagent`, or a `skill` answers cmod's `beforeOffer` instead, which keeps it out of the agent's lists and refuses a call of it with the same reason. A role switch that changes the tools the role refuses calls `invalidateOffers` with `breakPromptCache`, so each agent's tool list follows the new role at its next request. A switch that leaves the refused tools as they were keeps the prompt cache.

cmod's `prompt` job gives Claude the role's rules at the start of the conversation, and adds them again as a note each time the role changes. A subagent does not read the main conversation's notes, so the mod gives each subagent its role's rules when it starts, and again with its next tool call after a Skill moves it to another role.

## roles/Roles for cmod-claude-code

The mod provides `roles/Roles` with cmod's `provide` from its session code, as totalrecall provides `totalrecall/Recall`. A provider in session code answers only callers in the same session, so cmod-claude-code's pill and Roles view in a session read that session's role and nothing else. The mod tells `Change` on `roles/Roles` when the session's role or tab changes, and when a read of the role files changes what it holds. A read that finds the same roles tells nothing.

## The key binding

Roles declares the hotkey `cycle`, `shift+tab` by default, in `defineMod`. cmod binds it in Claude Code's `keybindings.json`, keeps a key you bound yourself, and lets you change it in Settings, under roles, Hotkeys.

## Reloading

The mod reads everything again when cmod's `fs.onChange` sees a file change in a roles folder, and when `agents.onChange` or `skills.onChange` sees an Agent or a Skill change. cmod's `fs.find` keeps what it read of each file until the file changes. The mod adds a command for each new role. A role command whose file is gone answers that it no longer applies, because Claude Code has no call that removes a command.

## rulebook's checks

rulebook runs every check, and asks each `beforeCheck` listener on its `rulebook/Rules` interface before it checks a call or a reply. Roles answers `'off'` for each rule whose `metadata.role` names a role other than the role of the agent the check is for, the subagent's when the check names a `task`, else the main agent's. It answers from the role in session state, with no call, and keeps cmod's 10 second limit, because the runtime Roles runs in stalled for up to 2.3 seconds in a live session, and an answer that misses its limit runs every rule. rulebook knows nothing of roles, and Roles runs no check of its own.

Roles lists rulebook's providers when it starts, and again at each `Change` that cmod's `cmod/Providers` tells for `rulebook/Rules`. Each time it removes its old listeners and listens on every provider in the list, so a rulebook that reloads gets a listener again.
