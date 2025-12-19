<template>
  <div class="text-center" :class="{ 'screen-shake': isShaking }">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      💀 FAIR MATCHMAKING 💀
    </h1>
    <p class="text-purple-300 text-xl mb-8">Skill-based. Trust us.</p>

    <div class="max-w-2xl mx-auto">
      <!-- Pre-game -->
      <div v-if="gameState === 'idle'" class="card-clash py-12">
        <div class="flex justify-around mb-8">
          <div class="text-center">
            <p class="text-gray-400 mb-2">You</p>
            <div class="text-6xl">🏰</div>
            <p class="text-blue-400 text-xl">Level 10</p>
            <p class="text-sm text-gray-500">F2P Player</p>
          </div>
          <div class="text-6xl text-red-500 animate-pulse self-center">VS</div>
          <div class="text-center">
            <p class="text-gray-400 mb-2">Opponent</p>
            <div class="text-6xl">🏰</div>
            <p class="text-red-400 text-xl">Level 14</p>
            <p class="text-sm text-gray-500">Maxed Everything</p>
          </div>
        </div>

        <div class="mb-6">
          <p class="text-lg text-yellow-400 mb-2">Enemy Deck:</p>
          <div class="flex justify-center gap-2 text-3xl">
            <span title="Mega Knight">🦍</span>
            <span title="E-Barbs">⚡</span>
            <span title="Rage">😡</span>
            <span title="Freeze">❄️</span>
            <span title="Wizard">🧙</span>
            <span title="Witch">🧹</span>
            <span title="Royal Giant">👹</span>
            <span title="Balloon">🎈</span>
          </div>
          <p class="text-xs text-red-400 mt-2">All Level 14. All Maxed. All Pain.</p>
        </div>

        <button @click="startGame" class="btn-clash text-2xl">
          ☠️ ACCEPT YOUR FATE ☠️
        </button>
      </div>

      <!-- Game Area -->
      <div v-if="gameState === 'playing'" class="relative">
        <!-- Enemy Side -->
        <div class="card-clash mb-4 py-4">
          <p class="text-red-400">Enemy Tower: UNKILLABLE</p>
          <div class="w-full bg-gray-700 rounded-full h-4 mt-2">
            <div class="bg-red-500 h-full rounded-full w-full"></div>
          </div>
          <p class="text-xs text-gray-400">HP: 99,999 / 99,999</p>
        </div>

        <!-- Arena - Dodge Game -->
        <div
          ref="arenaRef"
          class="relative bg-gradient-to-b from-green-900 to-green-950
                 h-64 rounded-xl border-4 border-green-700 overflow-hidden"
          @mousemove="movePlayer"
          @touchmove.prevent="touchMove"
        >
          <!-- Your Tower (moveable) -->
          <div
            class="absolute bottom-4 transition-all duration-75 text-5xl"
            :style="{ left: playerX + '%', transform: 'translateX(-50%)' }"
          >
            🏰
          </div>

          <!-- Falling Mega Knights -->
          <div
            v-for="mk in megaKnights"
            :key="mk.id"
            class="absolute text-5xl"
            :style="{ left: mk.x + '%', top: mk.y + '%' }"
          >
            🦍
          </div>

          <!-- E-Barbs -->
          <div
            v-for="eb in eBarbses"
            :key="eb.id"
            class="absolute text-4xl animate-rage"
            :style="{ left: eb.x + '%', top: eb.y + '%' }"
          >
            ⚡
          </div>

          <!-- Warning indicators -->
          <div
            v-for="warning in warnings"
            :key="warning.id"
            class="absolute text-3xl animate-pulse"
            :style="{ left: warning.x + '%', top: '0' }"
          >
            ⚠️
          </div>
        </div>

        <!-- Your Stats -->
        <div class="card-clash mt-4 py-4">
          <p class="text-blue-400">Your Tower: Barely Surviving</p>
          <div class="w-full bg-gray-700 rounded-full h-4 mt-2 overflow-hidden">
            <div
              class="bg-blue-500 h-full transition-all duration-200"
              :style="{ width: playerHealth + '%' }"
            ></div>
          </div>
          <p class="text-xs text-gray-400">HP: {{ Math.round(playerHealth * 0.01) }} / 1</p>
        </div>

        <div class="mt-4">
          <p class="text-2xl text-yellow-400">⏱️ Survive: {{ timeLeft.toFixed(1) }}s</p>
          <p class="text-sm text-gray-400">Move mouse/touch to dodge!</p>
        </div>
      </div>

      <!-- Game Over -->
      <div v-if="gameState === 'ended'" class="card-clash py-12">
        <div class="text-8xl mb-4">{{ survived ? '🏆' : '💀' }}</div>
        <h2 class="text-4xl text-stroke mb-4" :class="survived ? 'text-green-400' : 'text-red-400'">
          {{ survived ? 'IMPOSSIBLE!' : 'EXPECTED OUTCOME' }}
        </h2>
        <p class="text-2xl text-purple-300 mb-2">
          You survived {{ (10 - timeLeft).toFixed(1) }} seconds
        </p>
        <p class="text-xl text-yellow-400 mb-4">
          Dodged {{ dodgedCount }} attacks!
        </p>
        <p class="text-lg text-gray-400 italic mb-6">{{ endMessage }}</p>
        <button @click="resetGame" class="btn-clash">
          🔄 SUFFER AGAIN
        </button>
      </div>
    </div>

    <!-- Hit Flash -->
    <div
      v-if="hitFlash"
      class="fixed inset-0 bg-red-500/30 pointer-events-none z-50"
    ></div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'

const gameState = ref('idle')
const playerX = ref(50)
const playerHealth = ref(100)
const timeLeft = ref(10)
const megaKnights = ref([])
const eBarbses = ref([])
const warnings = ref([])
const isShaking = ref(false)
const hitFlash = ref(false)
const survived = ref(false)
const dodgedCount = ref(0)
const arenaRef = ref(null)

let gameInterval = null
let spawnInterval = null
let mkId = 0

const endMessages = [
  "git gud",
  "Skill issue detected",
  "Have you tried not being F2P?",
  "Matchmaking working as intended",
  "Your opponent was clearly more skilled (at spending money)",
  "The algorithm has spoken",
]

const impossibleMessage = "Wait... you actually survived?! This wasn't supposed to happen. Bug report filed."

const endMessage = ref('')

function startGame() {
  gameState.value = 'playing'
  playerHealth.value = 100
  timeLeft.value = 10
  megaKnights.value = []
  eBarbses.value = []
  warnings.value = []
  dodgedCount.value = 0

  gameInterval = setInterval(() => {
    timeLeft.value -= 0.05

    // Move mega knights down
    megaKnights.value.forEach(mk => {
      mk.y += 3

      // Check collision
      if (mk.y > 70 && mk.y < 90) {
        const distance = Math.abs(mk.x - playerX.value)
        if (distance < 15) {
          takeDamage(35)
          mk.y = 100 // Move past
        }
      }
    })

    // Move e-barbs across
    eBarbses.value.forEach(eb => {
      eb.x += eb.direction * 4

      // Check collision
      if (eb.y > 70) {
        const distance = Math.abs(eb.x - playerX.value)
        if (distance < 12) {
          takeDamage(20)
          eb.y = 100 // Move past
        }
      }
    })

    // Clean up off-screen enemies
    megaKnights.value = megaKnights.value.filter(mk => mk.y < 100)
    eBarbses.value = eBarbses.value.filter(eb => eb.x > -10 && eb.x < 110)
    warnings.value = warnings.value.filter(w => w.age++ < 20)

    // Count dodges
    if (megaKnights.value.some(mk => mk.y > 90)) dodgedCount.value++

    if (timeLeft.value <= 0) {
      survived.value = true
      endGame()
    }

    if (playerHealth.value <= 0) {
      survived.value = false
      endGame()
    }
  }, 50)

  spawnInterval = setInterval(() => {
    // Spawn warning
    const x = 10 + Math.random() * 80
    warnings.value.push({ id: mkId++, x, age: 0 })

    // Spawn mega knight after warning
    setTimeout(() => {
      megaKnights.value.push({
        id: mkId++,
        x,
        y: 0,
      })
    }, 500)

    // Occasional e-barbs from sides
    if (Math.random() < 0.4) {
      const fromLeft = Math.random() < 0.5
      eBarbses.value.push({
        id: mkId++,
        x: fromLeft ? -5 : 105,
        y: 60 + Math.random() * 20,
        direction: fromLeft ? 1 : -1,
      })
    }
  }, 800)
}

function takeDamage(amount) {
  playerHealth.value = Math.max(0, playerHealth.value - amount)
  isShaking.value = true
  hitFlash.value = true

  setTimeout(() => {
    isShaking.value = false
    hitFlash.value = false
  }, 200)
}

function movePlayer(e) {
  if (gameState.value !== 'playing' || !arenaRef.value) return

  const rect = arenaRef.value.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * 100
  playerX.value = Math.max(10, Math.min(90, x))
}

function touchMove(e) {
  if (gameState.value !== 'playing' || !arenaRef.value) return

  const touch = e.touches[0]
  const rect = arenaRef.value.getBoundingClientRect()
  const x = ((touch.clientX - rect.left) / rect.width) * 100
  playerX.value = Math.max(10, Math.min(90, x))
}

function endGame() {
  clearInterval(gameInterval)
  clearInterval(spawnInterval)
  gameState.value = 'ended'

  if (survived.value) {
    endMessage.value = impossibleMessage
  } else {
    endMessage.value = endMessages[Math.floor(Math.random() * endMessages.length)]
  }
}

function resetGame() {
  gameState.value = 'idle'
}

onUnmounted(() => {
  if (gameInterval) clearInterval(gameInterval)
  if (spawnInterval) clearInterval(spawnInterval)
})
</script>
