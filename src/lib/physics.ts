import { normalizeAngle } from './geometry'

export interface DragSample {
  /** Timestamp in ms. */
  t: number
  /** Unwrapped (continuous) wheel rotation in degrees. */
  angle: number
}

export interface SpinState {
  rotation: number
  /** Angular velocity in deg/s, positive = clockwise. */
  omega: number
}

export interface SpinParams {
  /** Exponential decay rate in 1/s. */
  decay?: number
  /** Constant (Coulomb) friction in deg/s^2. */
  coulombFriction?: number
  /** Velocity below which the wheel counts as stopped, in deg/s. */
  epsilon?: number
}

export const DEFAULT_DECAY = 0.75
export const DEFAULT_COULOMB_FRICTION = 20
export const DEFAULT_EPSILON = 8
export const MAX_LAUNCH_VELOCITY = 3000

/**
 * Release velocity from drag samples: deg/s over the most recent samples.
 * Falls back to the whole drag when fewer than two samples fall in the window.
 */
export function sampleVelocity(samples: DragSample[], windowMs = 120): number {
  if (samples.length < 2) return 0
  const last = samples[samples.length - 1]
  const cutoff = last.t - windowMs
  const window = samples.filter((s) => s.t >= cutoff)
  const first = window.length >= 2 ? window[0] : samples[0]
  const dt = (last.t - first.t) / 1000
  if (dt <= 0) return 0
  return (last.angle - first.angle) / dt
}

export function clampVelocity(
  velocity: number,
  max = MAX_LAUNCH_VELOCITY,
): number {
  return Math.max(-max, Math.min(max, velocity))
}

/**
 * Advances the spin by dt seconds. Velocity decays exponentially and loses an
 * additional constant amount per second, so the wheel always comes to rest.
 * Rotation advances with the post-decay velocity and stays normalized.
 */
export function stepSpin(
  state: SpinState,
  dt: number,
  params: SpinParams = {},
): { state: SpinState; stopped: boolean } {
  const decay = params.decay ?? DEFAULT_DECAY
  const coulomb = params.coulombFriction ?? DEFAULT_COULOMB_FRICTION
  const epsilon = params.epsilon ?? DEFAULT_EPSILON

  const decayed = state.omega * Math.exp(-decay * dt)
  const reduced = Math.max(0, Math.abs(decayed) - coulomb * dt)
  const omega = Math.sign(decayed) * reduced
  const rotation = normalizeAngle(state.rotation + omega * dt)
  const stopped = Math.abs(omega) < epsilon
  return { state: { rotation, omega: stopped ? 0 : omega }, stopped }
}
