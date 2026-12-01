import type { Material } from '../types'

/** Pull of the 6.5° slope in the table plane, towards the player (mm/s²). */
export const GRAVITY = 1110

/** Share of its speed the rolling ball loses per second. */
export const ROLLING_DAMPING = 0.02

/** Highest ball speed (mm/s). */
export const MAX_SPEED = 6000

/** Coulomb friction: tangential impulse at most this share of the normal impulse. */
export const FRICTION = 0.1

/** Approach speed (mm/s) under which a contact does not bounce. */
export const RESTING_SPEED = 30

/** Coefficient of restitution of each material. */
export const RESTITUTION: Record<Material, number> = {
  rail: 0.45,
  rubber: 0.75,
  flipper: 0.55,
  target: 0.5,
  bumper: 0.6,
  plunger: 0.2,
}

/** Extra speed a firewall gives along the contact normal (mm/s). */
export const BUMPER_KICK = 1100

/** Extra speed an active slingshot face gives along its normal (mm/s). */
export const SLINGSHOT_KICK = 1000

/** Normal speed (mm/s) from which a slingshot face fires. */
export const SLINGSHOT_THRESHOLD = 150

/** Normal speed (mm/s) from which a port drops or a patch counts a hit. */
export const TARGET_THRESHOLD = 250

/** Approach speed (mm/s) from which a plain impact emits a `wallHit` event. */
export const WALL_HIT_THRESHOLD = 80
