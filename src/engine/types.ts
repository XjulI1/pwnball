/** A point or a vector in table millimetres (x to the right, y towards the player). */
export type Vec = { x: number; y: number }

/** `playing`: ball on the table or on the plunger; `ballLost`: end-of-ball pause; `gameOver`: frozen. */
export type Phase = 'playing' | 'ballLost' | 'gameOver'

/** Which flipper, and which side of the table. */
export type FlipperSide = 'left' | 'right'

/** The three firewalls (pop bumpers). */
export type BumperId = 'FW-1' | 'FW-2' | 'FW-3'

/** The three ports of the drop target bank. */
export type PortId = '22' | '80' | '443'

/** The two patches (standup targets). */
export type PatchId = 'A' | 'B'

/** The three servers (standup targets in the middle of the table). */
export type ServerId = 'DB' | 'WEB' | 'DNS'

/** The three top lanes. */
export type TopLaneId = 'P' | 'W' | 'N'

/** Every lane sensor of the table. */
export type SensorId = TopLaneId | 'leftInlane' | 'rightInlane' | 'leftOutlane' | 'rightOutlane' | 'rollback'

/** The two one-way gates. */
export type GateId = 'shooterLane' | 'orbit'

/** Surface kind of an obstacle; it sets the restitution of a bounce. */
export type Material = 'rail' | 'rubber' | 'flipper' | 'target' | 'bumper' | 'plunger'

/** Direction the table is shaken towards: left, right or the back. */
export type NudgeDirection = 'left' | 'right' | 'up'

/** State of the three buttons during one tick. */
export type Buttons = { left: boolean; right: boolean; launch: boolean }

/** What the player does during one tick: the three buttons and, on its tick only, a nudge. */
export type GameInput = Buttons & { nudge?: NudgeDirection | null }

/** The ball: centre, velocity (mm/s), ticks left in the backdoor, and whether the backdoor may capture it. */
export type Ball = { x: number; y: number; vx: number; vy: number; heldTicks: number; saucerArmed: boolean }

/** Flipper angle (radians, clockwise from +x) and angular velocity of the last substep (rad/s). */
export type FlipperState = { angle: number; angularVelocity: number }

/** Progress of the table rules (`docs/jeu.md`, section Règles). */
export type RulesState = {
  rank: number
  network: number
  intrusion: number
  progress: number
  litLanes: Record<TopLaneId, boolean>
  multiplier: number
  bonus: number
  skillLane: TopLaneId | null
  skillTicksLeft: number | null
  shieldTicksLeft: number | null
  rollbackLit: boolean
  patches: Record<PatchId, boolean>
  extraBallLit: boolean
  extraBalls: number
  warnings: number
  warningTicks: number
  tilted: boolean
}

/** Complete, JSON-serialisable state of a game. */
export type GameState = {
  tickCount: number
  phase: Phase
  phaseTicksLeft: number
  ballNumber: number
  score: number
  rngState: number
  ball: Ball
  flippers: Record<FlipperSide, FlipperState>
  buttons: Buttons
  plungerTicks: number
  ports: Record<PortId, boolean>
  portsResetTicks: number
  occupiedSensors: SensorId[]
  rules: RulesState
}

/** What earned a `pointsAwarded` event. */
export type ScoreSource =
  | BumperId
  | `sling:${FlipperSide}`
  | TopLaneId
  | `port:${PortId}`
  | 'portBank'
  | `patch:${PatchId}`
  | `server:${ServerId}`
  | 'spinner'
  | 'orbit'
  | 'backdoor'
  | 'leftInlane'
  | 'rightInlane'
  | 'leftOutlane'
  | 'rightOutlane'
  | 'skillShot'
  | `step:${number}`
  | `intrusion:${number}`
  | 'bonus'

/** Everything that happened during a tick, in order. */
export type GameEvent =
  | { type: 'flipperMoved'; side: FlipperSide; direction: 'up' | 'down' }
  | { type: 'ballLaunched'; speed: number }
  | { type: 'shooterLaneExited' }
  | { type: 'wallHit'; material: Material; speed: number }
  | { type: 'bumperHit'; id: BumperId }
  | { type: 'slingshotHit'; side: FlipperSide }
  | { type: 'portDropped'; id: PortId }
  | { type: 'portBankCompleted' }
  | { type: 'portsReset' }
  | { type: 'patchHit'; id: PatchId }
  | { type: 'serverHit'; id: ServerId }
  | { type: 'laneEntered'; lane: SensorId }
  | { type: 'spinnerSpun'; turns: number }
  | { type: 'orbitCompleted' }
  | { type: 'saucerCaptured' }
  | { type: 'saucerEjected'; angle: number }
  | { type: 'pointsAwarded'; points: number; source: ScoreSource }
  | { type: 'ballLost'; ballNumber: number }
  | { type: 'ballReady'; ballNumber: number }
  | { type: 'gameOver'; score: number }
  | { type: 'tiltWarning'; warnings: number }
  | { type: 'tilt' }
  | { type: 'laneLit'; lane: TopLaneId }
  | { type: 'multiplierRaised'; multiplier: number }
  | { type: 'bonusCounted'; bonus: number; multiplier: number; points: number }
  | { type: 'missionStep'; intrusion: number; step: number; steps: number; reward: number }
  | { type: 'intrusionCompleted'; intrusion: number; name: string; reward: number }
  | { type: 'rankReached'; rank: number; name: string }
  | { type: 'networkStarted'; network: number }
  | { type: 'skillShotOffered'; lane: TopLaneId }
  | { type: 'skillShotMade'; points: number }
  | { type: 'ballSaved' }
  | { type: 'rollbackFired' }
  | { type: 'rollbackLit' }
  | { type: 'extraBallLit' }
  | { type: 'extraBallWon' }
  | { type: 'shootAgain' }

/** Discriminant of `GameEvent`. */
export type GameEventType = GameEvent['type']

/** Result of one tick: the new state and the events it produced. */
export type TickResult = { state: GameState; events: GameEvent[] }
