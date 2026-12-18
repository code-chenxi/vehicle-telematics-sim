/**
 * Reusable driving physics for the simulator: speed / steering / heading /
 * energy consumption / trip recording inputs. Pure logic with no rendering
 * or store dependency, shared by the first-person cockpit now and the
 * third-person stage later. The Pinia store remains the source of truth
 * for displayed state; views feed input in and sync results back.
 */
export interface DriveInput {
  throttle: boolean
  brake: boolean
  left: boolean
  right: boolean
}

export interface DrivingState {
  /** World position, meters */
  x: number
  z: number
  /** Heading, radians (0 = facing -Z) */
  heading: number
  /** Speed, m/s (negative = reversing) */
  speed: number
  /** Steering, -1 (right) .. 1 (left), smoothed */
  steer: number
  /** Front-wheel spin angle, radians */
  wheelSpin: number
}

export const createDrivingState = (): DrivingState => ({
  x: 0, z: 0, heading: 0, speed: 0, steer: 0, wheelSpin: 0,
})

const MAX_FORWARD = 38 // m/s, ~137 km/h
const MAX_REVERSE = -8 // m/s, ~-29 km/h
const WHEEL_RADIUS = 0.34

/** Advance the simulation by dt seconds; returns distance travelled (m). */
export function stepDriving(s: DrivingState, input: DriveInput, dt: number): number {
  if (input.throttle) s.speed += 7 * dt
  if (input.brake) s.speed -= (s.speed > 0.3 ? 11 : 4.5) * dt // brake first, then reverse
  s.speed -= s.speed * 0.35 * dt // coasting drag
  if (!input.throttle && !input.brake && Math.abs(s.speed) < 0.08) s.speed = 0
  s.speed = Math.max(MAX_REVERSE, Math.min(MAX_FORWARD, s.speed))

  const steerTarget = (input.left ? 1 : 0) - (input.right ? 1 : 0)
  s.steer += (steerTarget - s.steer) * Math.min(1, dt * 6)
  if (Math.abs(s.speed) > 0.05) {
    s.heading += s.steer * dt * Math.min(1.6, Math.abs(s.speed) / 6) * Math.sign(s.speed) * 0.55
  }
  s.x += -Math.sin(s.heading) * s.speed * dt
  s.z += -Math.cos(s.heading) * s.speed * dt
  s.x = Math.max(-140, Math.min(140, s.x))
  s.z = Math.max(-285, Math.min(285, s.z))
  s.wheelSpin += (s.speed * dt) / WHEEL_RADIUS
  return Math.abs(s.speed) * dt
}

export const speedKmh = (s: DrivingState) => Math.round(s.speed * 3.6)
export const gearOf = (s: DrivingState) => (s.speed > 0.3 ? 'D' : s.speed < -0.3 ? 'R' : 'P')

/**
 * Energy consumed over a distance, as SOC / fuel percentage points.
 * BEV drains SOC by rated range; ICE drains fuel by L/100km over a
 * simulated 55 L tank; PHEV drains SOC first, fuel once SOC is empty.
 */
export function energyDrain(
  energy: 'BEV' | 'PHEV' | 'ICE',
  rangeKm: number | undefined,
  fuelL100km: number | undefined,
  soc: number,
  deltaM: number,
): { soc: number; fuelPct: number } {
  const km = deltaM / 1000
  let socDrain = 0
  let fuelDrain = 0
  if (energy !== 'ICE') socDrain = (km / (rangeKm ?? 400)) * 100
  if (energy === 'ICE' || (energy === 'PHEV' && soc - socDrain <= 0)) {
    fuelDrain = ((km * (fuelL100km ?? 7)) / 100 / 55) * 100
  }
  return { soc: socDrain, fuelPct: fuelDrain }
}
