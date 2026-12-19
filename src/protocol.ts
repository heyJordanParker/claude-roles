export type Patterns = string | readonly string[]

export type Target = {
  readonly command?: Patterns
  readonly read?: Patterns
  readonly write?: Patterns
  readonly fetch?: Patterns
  readonly subagent?: Patterns
  readonly tool?: Patterns
  readonly skill?: Patterns
}

export type Gate = Target & {
  readonly reason?: string
}

export type Transition = Target & {
  readonly enter: string
}

export const roleColors = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'] as const

export type RoleColor = (typeof roleColors)[number]

export type RoleSpec = {
  readonly name: string
  readonly order: number
  readonly description: string
  readonly color?: RoleColor
  readonly rules: string
  readonly deny: readonly Gate[]
  readonly ask: readonly Gate[]
  readonly lasts?: 'turn'
  readonly after: readonly Transition[]
  readonly source: string
}

export type Problem = {
  readonly source: string
  readonly message: string
}

export const roleName = /^[A-Za-z0-9_-]{1,64}$/

export type Definitions = {
  readonly roles: readonly RoleSpec[]
  readonly problems: readonly Problem[]
  readonly folders: readonly string[]
  readonly agentRoles: Readonly<Record<string, string>>
  readonly skillRoles: Readonly<Record<string, string>>
}

export type RoleState = {
  readonly main: string | undefined
  readonly agents: Readonly<Record<string, string>>
}

export type EntryCause =
  | { readonly kind: 'start' }
  | { readonly kind: 'command'; readonly name: string }
  | { readonly kind: 'skill'; readonly name: string }
  | { readonly kind: 'agent'; readonly name: string }
  | { readonly kind: 'transition'; readonly name: string }
  | { readonly kind: 'turn-end' }
  | { readonly kind: 'mod'; readonly name: string }

export type RoleEntry = {
  readonly role: string
  readonly agentId: string | undefined
  readonly cause: EntryCause
  readonly at: number
}

export function rulesOf(role: RoleSpec): string {
  return [`Role: ${role.name}${role.description === '' ? '' : ` (${role.description})`}`, role.rules].filter((part) => part !== '').join('\n\n')
}
