import { permissions } from '../node_modules/@cmodjs/core/jobs/permissions.js'
import { prompt } from '../node_modules/@cmodjs/core/jobs/prompt.js'
import { slashCommand } from '../node_modules/@cmodjs/core/jobs/slash-command.js'
import { tool } from '../node_modules/@cmodjs/core/jobs/tool.js'
import { defineMod, messageOf, mods, provide, sessions, type View } from '../node_modules/@cmodjs/core/mod.js'
import { option } from '../node_modules/@cmodjs/core/options.js'
import { roleCommands, nextRole } from './jobs/role-commands.js'
import { factsOf, roleOffers, roleRules, roleTransitions } from './jobs/role-gates.js'
import { ruleRoles } from './jobs/rule-roles.js'
import { enterRole, roleNameOf, roleOf, onRoleEntered, rulesToTell, skillRoleOf } from './role-state.js'
import { rulesOf, type EntryCause } from './protocol.js'
import { reader } from './reader.js'
import { initialState, type RolesState } from './state.js'
import { rolesView } from './views/roles.js'
import { roleWidget } from './widgets/role.js'
import type { RolesSession, RolesView } from '../types/index.js'

const causeText = (cause: EntryCause) => (cause.kind === 'start' || cause.kind === 'turn-end' ? cause.kind : `${cause.kind} ${cause.name}`)

function listOfRoles(state: RolesState): string {
  const defined = state.project.definitions?.roles ?? []
  const problems = [...(state.memory.failure === '' ? [] : [`- ${state.memory.failure}`]), ...(state.project.definitions?.problems ?? []).map(({ source, message }) => `- ${source}: ${message}`)]
  const problemLines = problems.length === 0 ? [] : ['', 'Problems:', ...problems]
  if (defined.length === 0) return ['No roles are defined. A role is a Markdown file in ~/.claude/cmods/roles/ or a project\'s .claude/cmods/roles/.', ...problemLines].join('\n')
  const { main, agents } = state.session.roles
  const lines = defined.flatMap((role) => [
    `- ${role.name}${role.description === '' ? '' : `: ${role.description}`}${role.name === main ? ' (the session is in it)' : ''}`,
    ...factsOf(role).map((fact) => `  ${fact}`),
  ])
  const subagents = Object.entries(agents).map(([agent, role]) => `- ${agent} is in ${role}`)
  return [
    `The roles, in order. The session is ${main === undefined ? 'in no role' : `in ${main}`}.`,
    ...lines,
    ...(subagents.length === 0 ? [] : ['', 'Subagents:', ...subagents]),
    ...problemLines,
  ].join('\n')
}

function rolesViewOf(state: RolesState, defaultRole: string): RolesView {
  const definitions = state.project.definitions
  const names = (definitions?.roles ?? []).map(({ name }) => name)
  return {
    roles: (definitions?.roles ?? []).map((role) => ({ name: role.name, description: role.description, ...(role.color === undefined ? {} : { color: role.color }), order: role.order, facts: factsOf(role) })),
    problems: [...(state.memory.failure === '' ? [] : [{ source: 'roles', message: state.memory.failure }]), ...(definitions?.problems ?? []).map(({ source, message }) => ({ source, message }))],
    folders: [...(definitions?.folders ?? [])],
    defaultRole: names.includes(defaultRole) ? defaultRole : (names[0] ?? ''),
  }
}

export const roles = defineMod({
  name: 'roles',
  state: initialState,
  options: {
    defaultRole: option.text({ title: 'Starting role', description: 'The role a new session starts in. Leave it empty to start in the first role.', default: '' }),
  },
  hotkeys: {
    cycle: { title: 'Switch to the next role', default: 'shift+tab' },
  },

  async setup(mod) {
    const stepsAside = await mods.isLoaded('cmod-claude-code')
    const defaultRole = () => mod.options.defaultRole
    const roleFiles = reader(mod)
    const commands = mod.use(roleCommands())
    mod.use(permissions(roleRules))
    const offers = mod.use(roleOffers())
    mod.use(roleTransitions())
    mod.use(ruleRoles())
    mod.use(prompt({ name: 'Role', prompt: (_input, current) => {
      const role = roleOf(current.state, undefined)
      return role === undefined ? undefined : rulesOf(role)
    } }))

    const enter = (role: string, cause: EntryCause): string | undefined => {
      try {
        enterRole(mod, role, undefined, cause)
        return undefined
      } catch (error) {
        return messageOf(error)
      }
    }
    const cycle = (by: string) => {
      const role = nextRole(mod.state.project.definitions, mod.state.session.roles.main)
      if (role === undefined) return 'No roles yet. Add a role file to ~/.claude/cmods/roles/, such as review.md.'
      return enter(role, { kind: 'command', name: by })
    }
    const failed = (failure: string | undefined) => {
      if (failure !== undefined) throw new Error(failure)
    }
    const rolesProvided = provide('roles/Roles', {
      roles: () => rolesViewOf(mod.state, defaultRole()),
      current: (): RolesSession => {
        const { roleTab } = mod.state.memory
        return { role: roleOf(mod.state, undefined)?.name ?? null, tab: roleTab === null ? null : { title: roleTab.title, markdown: roleTab.markdown } }
      },
      enter: (role: string) => failed(enter(role, { kind: 'command', name: 'panel' })),
      cycle: () => failed(cycle('band')),
    })
    const changed = () => rolesProvided.tell('Change', {})
    const toastFailure = (role: string, failure: string | undefined) => void (failure === undefined || mod.toast.error(`Roles could not enter ${role}`, { description: failure }))

    const enterFromPanel = (role: string) => enter(role, { kind: 'command', name: 'panel' })
    const cycleFromBand = () => cycle('band')
    let view: View | undefined
    if (!stepsAside) {
      view = mod.views.add(rolesView((role) => toastFailure(role, enterFromPanel(role)), defaultRole))
      mod.widgets.add(roleWidget(() => toastFailure('the next role', cycleFromBand())))
    }
    mod.hotkeys.cycle.onPress(() => toastFailure('the next role', cycle('hotkey')))

    mod.use(
      slashCommand({
        name: 'role',
        description: 'Switch to the next role, or to the role you name',
        argumentHint: '[role]',
        immediate: true,
        reply: ({ args }) => {
          const named = args.trim()
          const failure = named === '' ? cycle('role') : enter(named, { kind: 'command', name: 'role' })
          return failure === undefined ? undefined : `/role failed: ${failure}`
        },
      }),
    )
    mod.use(
      tool({
        name: 'list_roles',
        description: "List Roles' roles in order, with what each refuses, asks about, and enters, the role the session and each subagent is in, and each problem in the role files.",
        isDeferred: true,
        execute: async () => {
          void refresh()
          await rolesRead
          return listOfRoles(mod.state)
        },
      }),
    )
    mod.use(
      slashCommand({
        name: 'roles',
        description: 'Show or hide the Roles view: the roles and their problems',
        immediate: true,
        reply: () => view?.toggle({ focus: true }),
      }),
    )

    const syncRoles = () => {
      const { definitions } = mod.state.project
      if (definitions !== null) commands.sync(definitions)
      offers.sync()
    }
    let rolesRead: Promise<unknown> = Promise.resolve()
    const read = async () => {
      const roles = roleFiles.read()
      rolesRead = roles.catch(() => undefined)
      try {
        const isChanged = await roles
        syncRoles()
        const hadFailure = mod.state.memory.failure !== ''
        mod.state.memory.failure = ''
        if (isChanged || hadFailure) changed()
      } catch (error) {
        mod.state.memory.failure = `Roles could not read the roles: ${messageOf(error)}`
        changed()
      }
    }
    let reading: Promise<void> | undefined
    let rereading: Promise<void> | undefined
    const refresh = (): Promise<void> => {
      if (reading === undefined) {
        reading = read().finally(() => {
          reading = undefined
        })
        return reading
      }
      rereading ??= reading.then(() => {
        rereading = undefined
        return refresh()
      })
      return rereading
    }
    const definitionsRead = async () => {
      if (mod.state.project.definitions === null) {
        if (reading === undefined) void refresh()
        await rolesRead
      }
      offers.sync()
    }
    const enterAs = (role: string | undefined, agentId: string | undefined, cause: EntryCause) => {
      if (role !== undefined) enterRole(mod, role, agentId, cause)
    }

    const toldRules = (agentId: string | undefined, always: boolean) => {
      const role = agentId === undefined ? undefined : rulesToTell(mod.state, agentId, always)
      return role === undefined ? undefined : rulesOf(role)
    }
    const noteOf = (note: string | undefined) => (note === undefined ? undefined : { note })
    const startRole = (agentType: string | undefined) => {
      const definitions = mod.state.project.definitions
      if (mod.state.session.roles.main !== undefined || definitions === null) return
      const fromAgent = agentType === undefined ? undefined : definitions.agentRoles[agentType]
      const names = definitions.roles.map(({ name }) => name)
      const initial = fromAgent ?? (names.includes(defaultRole()) ? defaultRole() : names[0])
      enterAs(initial, undefined, fromAgent === undefined || agentType === undefined ? { kind: 'start' } : { kind: 'agent', name: agentType })
    }

    sessions.current.beforeSessionStart((start) => {
      void definitionsRead()
        .then(() => startRole(start.agentType))
        .catch((error: unknown) => mod.log(`Roles could not start the session in its role: ${messageOf(error)}`, { level: 'error' }))
      return undefined
    })

    const startedTasks = new Set<string>()
    sessions.current.agents.beforePrompt(async (message) => {
      if (message.task === undefined) {
        await definitionsRead()
        startRole(sessions.current.agentType)
        const skill = /^\/([^\s]+)/.exec(message.text)?.[1]
        if (skill !== undefined) enterAs(skillRoleOf(mod.state, skill), undefined, { kind: 'skill', name: skill })
        return undefined
      }
      if (startedTasks.has(message.task)) return undefined
      startedTasks.add(message.task)
      const agentType = message.agentType
      if (agentType !== undefined) enterAs(mod.state.project.definitions?.agentRoles[agentType], message.task, { kind: 'agent', name: agentType })
      return noteOf(toldRules(message.task, true))
    })

    sessions.current.beforePermissionCheck((check) => noteOf(toldRules(check.task, false)))
    sessions.current.agents.beforeToolResult((result) => {
      const skill = result.name === 'Skill' ? result.input['skill'] : undefined
      if (typeof skill === 'string') enterAs(skillRoleOf(mod.state, skill), result.task, { kind: 'skill', name: skill })
      return noteOf(toldRules(result.task, false))
    })

    sessions.current.agents.beforeTurnEnd((turn) => {
      if (turn.prompt.task !== undefined) return undefined
      const { previous } = mod.state.session
      if (roleOf(mod.state, undefined)?.lasts === 'turn' && previous !== null) enterAs(previous, undefined, { kind: 'turn-end' })
      return undefined
    })
    roleFiles.onChange(() => refresh())
    onRoleEntered(mod, changed)

    void refresh()

    return {
      current: async ({ agentId }: { readonly agentId?: string }) => ({ role: roleNameOf(mod.state, agentId) ?? null }),
      enter: async ({ role, agentId, by }: { readonly role: string; readonly agentId?: string; readonly by: string }) => {
        enterRole(mod, role, agentId, { kind: 'mod', name: by })
        return { role }
      },
      roles: async () => ({ roles: (mod.state.project.definitions?.roles ?? []).map(({ name, description, order }) => ({ name, description, order })) }),
      entries: async () => ({ entries: mod.state.session.entries.map(({ role, agentId, cause, at }) => ({ role, cause: causeText(cause), at, ...(agentId === undefined ? {} : { agentId }) })) }),
      showTab: async ({ title, markdown }: { readonly title: string; readonly markdown: string }) => {
        mod.state.memory.roleTab = { title, markdown }
        mod.state.session.tab = 'role'
        changed()
        return {}
      },
      hideTab: async () => {
        mod.state.memory.roleTab = null
        changed()
        return {}
      },
    }
  },
})
