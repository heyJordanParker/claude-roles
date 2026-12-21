# Roles

- The root is the Roles mod, the plugin named `roles`.
- `node_modules/@cmodjs/core/docs/` holds the docs of the installed `@cmodjs/core`. Read the doc for the part you change, starting at `index.md`, before mod work.
- `src/protocol.ts` holds the types of a role file and of the session's role.
- Mod code in `src/` runs with no Node or Bun. The mod reads the role files with cmod's `fs.find`, and each Agent's and Skill's `roles.role` metadata with `agents.list` and `skills.list`. It owns the role, in cmod's `session` state.
- The mod provides `roles/Roles`, typed in `types/index.d.ts`, for the apps that draw Roles. Roles draws nothing itself. cmod-claude-code draws the role pill.
- `types/index.d.ts` copies rulebook's `rulebook/Rules` interface, because Roles does not list rulebook as a dependency. A rule's `metadata.role` is Roles' key, and rulebook never reads it.
- cmod lists no `rulebook/Rules` provider during `setup` when rulebook starts after Roles, so `src/jobs/rule-roles.ts` lists rulebook's providers again at each `cmod/Providers` `Change`.
- `cmod check .` runs the type check, lint, and `bun test`, and writes `.claude-plugin/types/`, which the type check needs.
- `cmod link` loads this checkout, in place of the installed Roles, in every session that works in this folder. To try a build in one session, start it with `cmod sessions start --plugin-dir <checkout>`.
- `main` is the development branch and `release` the production branch. Run `cmod check .` once, before the push, then `git pull --rebase` and `git push` to `main`. Only `cmod publish`, in the Release workflow on a version bump, moves `release`.
- `examples/` must load with no problem: the test `the examples load with no problem` in `tests/mod.test.ts` loads every file in it.

@../Precedent.md
