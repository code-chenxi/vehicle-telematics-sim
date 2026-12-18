<script setup lang="ts">
import { ref } from 'vue'
import { parseIntent } from '../services/agent'
import { topics, SIM_VIN } from '../services/mqtt'
import { useVehicleStore } from '../stores/vehicle'

const s = useVehicleStore()
const text = ref('')
const hint = ref('试试：「打开空调调到 22 度」「锁车」「鸣笛找车」')

function ask() {
  const intent = parseIntent(text.value)
  if (!intent) { hint.value = '没听懂，换个说法试试（本地模拟解析）'; return }
  s.sendCommand(intent.type, intent.label, intent.params)
  hint.value = `Agent → 工具调用 ${intent.type}，已下发`
  text.value = ''
}
</script>

<template>
  <section class="page">
    <h2>远程控制 · Agent</h2>
    <p class="dim">指令经 {{ topics.cmd(SIM_VIN) }} 下发、{{ topics.cmdAck(SIM_VIN) }} 回执；当前本地模拟，未连真实 broker。</p>
    <div class="shortcut-grid">
      <button @click="s.sendCommand('lock', '远程锁车')">锁车</button>
      <button @click="s.sendCommand('unlock', '远程解锁')">解锁</button>
      <button @click="s.sendCommand('climate_on', '打开空调')">开空调</button>
      <button @click="s.sendCommand('horn', '鸣笛寻车')">鸣笛寻车</button>
      <button @click="s.sendCommand('trunk', '后备箱')">后备箱</button>
      <button @click="s.sendCommand('windows', '车窗控制')">车窗</button>
      <button @click="s.sendCommand('lights', '车灯控制')">车灯</button>
    </div>
    <form class="agent-box" @submit.prevent="ask">
      <input v-model="text" placeholder="自然语言控车，如：把空调开到 22 度" />
      <button class="primary" type="submit">发送</button>
    </form>
    <p class="dim">{{ hint }}</p>
    <h3>指令回执</h3>
    <ul class="receipts">
      <li v-for="r in s.receipts" :key="r.cmdId">
        <span class="chip" :class="{ on: r.status === 'ack' }">{{ r.status === 'ack' ? '已回执' : '下发中' }}</span>
        <strong>{{ r.label }}</strong>
        <span class="dim">{{ r.at }} · {{ r.detail }}</span>
      </li>
      <li v-if="!s.receipts.length" class="dim">暂无指令</li>
    </ul>
  </section>
</template>
