<script setup lang="ts">
import { ref } from 'vue'
import {
  AppWindow, Check, Lightbulb, LoaderCircle, Lock, LockOpen,
  PackageOpen, RadioTower, Send, Snowflake, Sparkles, Volume2,
} from 'lucide-vue-next'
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
    <p class="eyebrow">Remote · Agent</p>
    <div class="page-title"><h2>远程控制 · Agent</h2></div>
    <p class="dim">
      指令经 {{ topics.cmd(SIM_VIN) }} 下发、{{ topics.cmdAck(SIM_VIN) }} 回执；当前本地模拟，未连真实 broker。
    </p>
    <div class="shortcut-grid">
      <button @click="s.sendCommand('lock', '远程锁车')"><Lock :size="21" :stroke-width="1.8" />锁车</button>
      <button @click="s.sendCommand('unlock', '远程解锁')"><LockOpen :size="21" :stroke-width="1.8" />解锁</button>
      <button @click="s.sendCommand('climate_on', '打开空调')"><Snowflake :size="21" :stroke-width="1.8" />开空调</button>
      <button @click="s.sendCommand('horn', '鸣笛寻车')"><Volume2 :size="21" :stroke-width="1.8" />鸣笛寻车</button>
      <button @click="s.sendCommand('trunk', '后备箱')"><PackageOpen :size="21" :stroke-width="1.8" />后备箱</button>
      <button @click="s.sendCommand('windows', '车窗控制')"><AppWindow :size="21" :stroke-width="1.8" />车窗</button>
      <button @click="s.sendCommand('lights', '车灯控制')"><Lightbulb :size="21" :stroke-width="1.8" />车灯</button>
    </div>

    <h3 style="margin-top:24px"><Sparkles :size="17" />自然语言控车</h3>
    <form class="agent-box" @submit.prevent="ask">
      <input v-model="text" placeholder="如：把空调开到 22 度" aria-label="自然语言指令" />
      <button class="primary" type="submit"><Send :size="16" />发送</button>
    </form>
    <p class="dim">{{ hint }}</p>

    <h3 style="margin-top:24px"><RadioTower :size="17" />指令回执</h3>
    <ul class="receipts">
      <li v-for="r in s.receipts" :key="r.cmdId">
        <Check v-if="r.status === 'ack'" class="ok-icon" :size="18" :stroke-width="2.4" />
        <LoaderCircle v-else class="spin-icon" :size="18" :stroke-width="2" />
        <span class="chip" :class="{ on: r.status === 'ack' }">{{ r.status === 'ack' ? '已回执' : '下发中' }}</span>
        <strong>{{ r.label }}</strong>
        <span class="dim">{{ r.at }} · {{ r.detail }}</span>
      </li>
      <li v-if="!s.receipts.length" class="dim">暂无指令</li>
    </ul>
  </section>
</template>
