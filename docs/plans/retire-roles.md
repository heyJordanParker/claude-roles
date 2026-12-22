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
- cmod-claude-code: its owner writes the diff in the ask this Plan files. `src/roles/roles.tsx` reads `roles/Roles`, which no plugin provides after this.
  - Capabilities: the role pill, the Roles view, and the `nextRole` hotkey.
  - Depends on: cmod, and no longer on `roles/Roles`.
- dotfiles: its owner removes Roles from `packages/claude/settings.json`.
  - Capabilities: none change.
  - Depends on: cmod from cmod's own marketplace.

Overlaps: Role is claimed by claude-roles and cmod. cmod owns it.

## Capability changes

claude-roles has no `Capabilities.md`. These are its Capabilities, from `README.md` and `docs/roles.md`:

```diff
  cmod keeps these
- A person can define a role as a file, for every project or one.
- A role can refuse a tool call, or ask the person first.
- An agent can start in the role its file names.
```

```diff
  these end
- A person can switch a running session's role.
- A Skill can enter a role when it loads.
- A role can last one turn.
- A role can hand over to another after a matching call.
- A role can add its own reason to a refusal.
```

A rulebook rule that runs only for one role is rulebook's own work, #th_raormkozaras.

No role file exists on Jordan's M2 MacBook Pro in `~/.claude/cmods/roles` or in any project under `~/Developer`, so no role there stops working.

## UX changes

```diff
- The Roles plugin's role shows below the prompt and in the Roles view.
- shift+tab moves the session to the next role.
```

cmod-claude-code decides with its own Plan what the pill shows from cmod's roles, and what shift+tab does.

## Precedent

A Homebrew formula deprecated for its replacement: the old package names the new one, installs move first, and the source is archived, never deleted. No deviation.

## Architecture

The order keeps cmod installed at each step:

1. cmod-claude-code releases the pill on cmod's roles, and gives shift+tab back.
2. Each computer has `cmod@cmod` enabled at 32.0.0 or later.
3. dotfiles deletes `roles@roles`, `cmod@roles`, and the `roles` marketplace from `settings.json`, and uninstalls both plugins on each computer: Jordans-M2-MBP, the Mac Studio, and the devbox.
4. `README.md` opens with a line that says cmod holds roles now, and where role files go.
5. `gh repo archive heyJordanParker/claude-roles` makes the repository read-only.

Undo: `gh repo unarchive`, then add the marketplace and install `roles@roles` 5.0.1 again.

## Verification

- cmod: a session in a role refuses its denied command on the first call. Passed on 32.0.0 in #th_ic2bdz3sngqt-2y8jpj, and runs again after step 3.
- cmod-claude-code: that session's pill names the cmod role.
- dotfiles: `claude plugin list` on each computer shows `cmod@cmod` enabled and no `@roles` plugin.

## Done when

- A session's status line names the role cmod enforces: `cmod terminal screen <session>` shows it.
- No computer runs Roles: `claude plugin list | grep @roles` prints nothing on each.
- cmod still runs on each: `cmod --version` prints 32.0.0 or later.
- The repository is archived: `gh repo view heyJordanParker/claude-roles --json isArchived` prints true.
