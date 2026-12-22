# Retire the Roles plugin

## Problem

cmod 32.0.0 enforces roles itself, and the Roles plugin still runs beside it with its own role. A session in cmod's `locked` role shows `role unlocked`, and an agent started by `cmod sessions start` gets no role from Roles at all (#th_ld2shu3bcs2j-2y73). Jordan and every agent he runs in a role read the wrong role.

Source: #th_ic2bdz3sngqt, from cmod's #th_b63knez6ij4m-ikf. Jordan approved the architecture that moves roles into cmod.

## Modules

- claude-roles: deleted. It has no `Module.md`, and gets none, because the repository is archived.
  - Capabilities: every one in the list below.
  - Depends on: nothing once this ships.
- cmod: no change. It owns Role.
  - Capabilities: a role denies or asks about tool calls, and an agent lists its roles.
  - Depends on: no new Module.
- cmod-claude-code: its Plan is `session-roles.md` in #th_sk6ete5sxfco, which holds the diff of its files.
  - Capabilities: the role pill and the Roles view, read from cmod.
  - Depends on: cmod, and no longer on `roles/Roles`.
- dotfiles: its owner removes Roles from `packages/claude/settings.json`.
  - Capabilities: none change.
  - Depends on: cmod from cmod's own marketplace.

Overlaps:

- Role is claimed by claude-roles and cmod. cmod owns it, as Jarvis ruled in #th_gcm5xoxptrre-2mlkpj.
- The role pill has two designs. The reader of `roles/Roles` from #th_gcm5xoxptrre-dph shipped and runs today. The same ruling ends it, and `session-roles.md` replaces it.

## Capability changes

claude-roles has no `Capabilities.md`. These are its Capabilities, from `README.md` and `docs/roles.md`:

```diff
  cmod keeps these
- A person can define a role as a file, for every project or one.
- A role can refuse a tool call, or ask the person first.
- An agent can start in the role its file names.
- A role can say why it refuses a call, now in its instructions, not in the refusal.
```

```diff
  these end
- A person can switch a running session's role.
- A Skill can enter a role when it loads.
- A role can last one turn.
- A role can hand over to another after a matching call.
```

These four end for one reason: roles are fixed for the agent, as Jordan answered in #th_ic2bdz3sngqt-31e8pj. In the architecture Jordan approved, an agent's file fixes its session's roles for the whole session, so there is no switch for a person, a Skill, a turn, or a call to make. Its `agents-and-roles.md` lists this plugin under Deleted, "with shift+tab switching, /role and its MCP tool" (#th_gcm5xoxptrre-2mpepj).

The refusal reason moves. Claude Code makes the refusal from its own permission rules, which hold no reason, so the role's instructions say why. Session 4aefce0d was refused `uname` and answered with the reason and the alternative its role's instructions give.

A rulebook rule that runs only for one role is rulebook's own work, #th_raormkozaras.

### Who uses a role today

Roles ships no built-in role. A role exists only as a file in `~/.claude/cmods/roles/` or a project's `.claude/cmods/roles/`, and with no file a session has no role.

- Jordans-M2-MBP: no role file, and no agent or Skill of ours names one. No open session's screen shows a role pill.
- The Mac Studio and the devbox: no role file, checked in #th_qqcwbp3hsuds. The Mac Studio runs Roles 5.0.1 and the devbox 3.0.4.
- `role unlocked` came from two test files in `/tmp/roles-live`. It showed only in that folder's sessions, and the files are deleted.

shift+tab is bound to the next role on Jordans-M2-MBP. With no role file it switches nothing, and it hides Claude Code's own mode switch.

## UX changes

What Jordan sees once this ships, as `session-roles.md` defines it:

```diff
- Below the prompt: the Roles plugin's role, a button for the next one.
+ Below the prompt: a badge for each role cmod enforces, or nothing with no role.
- shift+tab: the next role.
+ shift+tab: Claude Code's own mode switch.
- /roles: each role as a button that enters it.
+ /roles: each role with its rules, and each file cmod could not read.
- /role and /<role>: switch the role.
```

## Precedent

A Homebrew formula deprecated for its replacement: the old package names the new one, installs move first, and the source is archived, never deleted. No deviation.

## Architecture

The order keeps cmod installed at each step:

1. cmod-claude-code releases `session-roles.md`: the pill and `/roles` read cmod, and shift+tab is Claude Code's again.
2. Each computer has `cmod@cmod` enabled at 32.0.0 or later. All three hold 32.1.0 today.
3. dotfiles deletes `roles@roles`, `cmod@roles`, and the `roles` marketplace from `settings.json`, and runs `cmod remove roles`, then `claude plugin uninstall cmod@roles`, on each computer: Jordans-M2-MBP, the Mac Studio, and the devbox. Roles 3.0.4 on the devbox still has a program, which `cmod remove` tears down.
4. `README.md` opens with a line that says cmod holds roles now, and where role files go.
5. `gh repo archive heyJordanParker/claude-roles` makes the repository read-only.

Undo: `gh repo unarchive`, then add the marketplace and install `roles@roles` 5.0.1 again.

## Verification

- cmod: a session in a role refuses its denied command on the first call. Passed on 32.0.0 in #th_ic2bdz3sngqt-2y8jpj, and runs again after step 3.
- cmod: a session with two roles obeys both at once. Passed on 33.5.0 in session dee72b58, and runs again after step 3.
- cmod: a session whose role's instructions give a reason is refused its denied call, and answers with that reason and the alternative. Passed on 33.5.0 in session 4aefce0d, and runs again after step 3.
- cmod-claude-code: with Roles uninstalled, that session's pill names the cmod role, and shift+tab changes Claude Code's mode.
- dotfiles: `claude plugin list` on each computer shows `cmod@cmod` enabled and no `@roles` plugin.

## Done when

- A session's status line names the role cmod enforces: `cmod terminal screen <session>` shows it.
- No computer runs Roles: `claude plugin list | grep @roles` prints nothing on each.
- cmod still runs on each: `cmod --version` prints 32.0.0 or later.
- The repository is archived: `gh repo view heyJordanParker/claude-roles --json isArchived` prints true.
