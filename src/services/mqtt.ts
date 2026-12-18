// MQTT 接口层（预留）：主题与 payload 结构与开发清单一致。
// 当前为本地模拟实现，未连接真实 broker；后期接 EMQX 时
// 只需新增 MqttWsBus（MQTT over WebSocket）实现同一接口，UI/状态机不改。

export const topics = {
  telemetry: (vin: string) => `vehicle/${vin}/telemetry`,
  event: (vin: string) => `vehicle/${vin}/event`,
  cmd: (vin: string) => `vehicle/${vin}/cmd`,
  cmdAck: (vin: string) => `vehicle/${vin}/cmd/ack`,
}

export interface TelemetryPayload {
  vin: string
  ts: number
  speedKmh: number
  gear: string
  soc?: number
  fuelPct?: number
  locked: boolean
  climateOn: boolean
  cabinTemp: number
}

export interface CmdPayload {
  cmdId: string
  type: string
  params?: Record<string, unknown>
  ts: number
}

export interface CmdAckPayload {
  cmdId: string
  ok: boolean
  detail: string
  ts: number
}

export interface VehicleBus {
  readonly mode: 'local-sim' | 'mqtt-ws'
  publish(topic: string, payload: unknown): void
  subscribe(topic: string, handler: (payload: never) => void): () => void
}

/** 本地模拟总线：同进程 pub/sub，模拟 T-Box 收到 cmd 后回 ack */
export class LocalSimBus implements VehicleBus {
  readonly mode = 'local-sim' as const
  private handlers = new Map<string, Set<(p: never) => void>>()

  publish(topic: string, payload: unknown): void {
    this.handlers.get(topic)?.forEach((h) => h(payload as never))
  }
  subscribe(topic: string, handler: (payload: never) => void): () => void {
    if (!this.handlers.has(topic)) this.handlers.set(topic, new Set())
    this.handlers.get(topic)!.add(handler)
    return () => this.handlers.get(topic)?.delete(handler)
  }
}

export const bus: VehicleBus = new LocalSimBus()
export const SIM_VIN = 'SIM00000000000001'
