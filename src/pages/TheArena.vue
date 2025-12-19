<template>
  <div class="text-center" :class="{ 'screen-shake': isShaking }">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      ⚔️ THE ARENA ⚔️
    </h1>
    <p class="text-purple-300 text-xl mb-8">Spam troops like a true mid-ladder champion</p>

    <!-- Game Area -->
    <div class="relative max-w-2xl mx-auto">
      <!-- Enemy Tower -->
      <div class="card-clash mb-4 py-6">
        <div class="text-6xl mb-2">🏰</div>
        <p class="text-red-400 text-lg">ENEMY TOWER</p>
        <div class="w-full bg-gray-700 rounded-full h-4 mt-2 overflow-hidden">
          <div
            class="bg-gradient-to-r from-red-500 to-red-700 h-full transition-all duration-300"
            :style="{ width: enemyHealth + '%' }"
          ></div>
        </div>
        <p class="text-xs text-gray-400 mt-1">HP: {{ Math.round(enemyHealth * 45.93) }}</p>
      </div>

      <!-- Bridge / Click Zone -->
      <div
        v-if="gameState === 'playing'"
        @click="spawnHog"
        class="relative bg-gradient-to-r from-stone-700 via-stone-600 to-stone-700
               h-40 rounded-xl border-4 border-stone-500 cursor-pointer
               hover:from-stone-600 hover:via-stone-500 hover:to-stone-600
               transition-all duration-150 overflow-hidden"
      >
        <div class="absolute inset-0 flex items-center justify-center">
          <p class="text-3xl text-stroke animate-pulse">🌉 CLICK TO SPAM BRIDGE! 🌉</p>
        </div>

        <!-- Spawned Hogs -->
        <transition-group name="hog">
          <div
            v-for="hog in hogs"
            :key="hog.id"
            class="absolute text-5xl animate-bounce"
            :style="{ left: hog.x + '%', top: hog.y + '%' }"
          >
            🐗
          </div>
        </transition-group>
      </div>

      <!-- Pre-game -->
      <div v-if="gameState === 'idle'" class="card-clash py-12">
        <p class="text-2xl text-yellow-400 mb-4">Ready to lose?</p>
        <button @click="startGame" class="btn-clash text-2xl">
          🏆 START BATTLE 🏆
        </button>
      </div>

      <!-- Game Over -->
      <div v-if="gameState === 'ended'" class="card-clash py-8">
        <div class="text-6xl mb-4">{{ playerWon ? '🏆' : '💀' }}</div>
        <h2 class="text-4xl text-stroke mb-2" :class="playerWon ? 'text-green-400' : 'text-red-400'">
          {{ playerWon ? 'VICTORY!' : 'DEFEAT!' }}
        </h2>
        <p class="text-xl text-purple-300 mb-2">
          You spawned <span class="text-yellow-400 text-3xl">{{ hogsSpawned }}</span> Hog Riders!
        </p>
        <p class="text-lg text-gray-400 italic mb-4">{{ defeatMessage }}</p>
        <button @click="resetGame" class="btn-clash">
          🔄 TRY AGAIN (IT WON'T HELP)
        </button>
      </div>

      <!-- Your Tower -->
      <div class="card-clash mt-4 py-6">
        <div class="text-6xl mb-2">🏰</div>
        <p class="text-blue-400 text-lg">YOUR TOWER</p>
        <div class="w-full bg-gray-700 rounded-full h-4 mt-2 overflow-hidden">
          <div
            class="bg-gradient-to-r from-blue-500 to-blue-700 h-full transition-all duration-300"
            :style="{ width: playerHealth + '%' }"
          ></div>
        </div>
        <p class="text-xs text-gray-400 mt-1">HP: {{ Math.round(playerHealth * 45.93) }}</p>
      </div>

      <!-- Elixir Bar -->
      <div v-if="gameState === 'playing'" class="mt-6">
        <div class="flex items-center justify-center gap-4">
          <span class="text-2xl">💜</span>
          <div class="w-64 bg-gray-700 rounded-full h-6 overflow-hidden elixir-glow">
            <div
              class="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-100"
              :style="{ width: (elixir / 10) * 100 + '%' }"
            ></div>
          </div>
          <span class="text-2xl font-bold text-purple-300">{{ Math.floor(elixir) }}/10</span>
        </div>
        <p class="text-sm text-gray-400 mt-2">⏱️ Time: {{ timeLeft.toFixed(1) }}s</p>
      </div>
    </div>

    <!-- HOG RIDAAAA popup -->
    <transition name="hog-scream">
      <div
        v-if="showHogScream"
        class="fixed inset-0 flex items-center justify-center pointer-events-none z-50"
      >
        <div class="text-6xl md:text-8xl hog-text text-stroke animate-bounce">
          HOOOOG RIDAAAAA!
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'

const gameState = ref('idle') // idle, playing, ended
const elixir = ref(10)
const timeLeft = ref(5)
const hogsSpawned = ref(0)
const hogs = ref([])
const playerHealth = ref(100)
const enemyHealth = ref(100)
const playerWon = ref(false)
const isShaking = ref(false)
const showHogScream = ref(false)

let gameInterval = null
let hogId = 0

const defeatMessages = [
  "Matchmaking working as intended.",
  "Have you tried having a maxed deck?",
  "Your opponent had skill. And Level 14.",
  "The Hog Riders tried their best. You didn't.",
  "Maybe try E-Barbs Rage next time?",
  "Skill issue detected.",
  "Your tower had it coming.",
]

const defeatMessage = ref('')

function startGame() {
  gameState.value = 'playing'
  elixir.value = 10
  timeLeft.value = 5
  hogsSpawned.value = 0
  hogs.value = []
  playerHealth.value = 100
  enemyHealth.value = 100

  gameInterval = setInterval(() => {
    timeLeft.value -= 0.1
    elixir.value = Math.min(10, elixir.value + 0.3)

    // Random damage to both towers for chaos
    if (Math.random() < 0.3) {
      playerHealth.value = Math.max(0, playerHealth.value - Math.random() * 8)
      triggerShake()
    }
    if (hogsSpawned.value > 0 && Math.random() < 0.2) {
      enemyHealth.value = Math.max(0, enemyHealth.value - Math.random() * 3)
    }

    if (timeLeft.value <= 0) {
      endGame()
    }
  }, 100)
}

function spawnHog() {
  if (elixir.value >= 4) {
    elixir.value -= 4
    hogsSpawned.value++

    const newHog = {
      id: hogId++,
      x: 10 + Math.random() * 80,
      y: 10 + Math.random() * 60,
    }
    hogs.value.push(newHog)

    // Show HOG RIDAAAA occasionally
    if (Math.random() < 0.3) {
      showHogScream.value = true
      setTimeout(() => showHogScream.value = false, 500)
    }

    // Remove hog after animation
    setTimeout(() => {
      hogs.value = hogs.value.filter(h => h.id !== newHog.id)
    }, 1000)
  }
}

function triggerShake() {
  isShaking.value = true
  setTimeout(() => isShaking.value = false, 500)
}

function endGame() {
  clearInterval(gameInterval)
  gameState.value = 'ended'

  // You always lose unless you spam like crazy
  playerWon.value = hogsSpawned.value >= 8 && Math.random() < 0.3

  if (!playerWon.value) {
    playerHealth.value = 0
    defeatMessage.value = defeatMessages[Math.floor(Math.random() * defeatMessages.length)]
  } else {
    enemyHealth.value = 0
    defeatMessage.value = "Wait, you actually won? That's... not supposed to happen."
  }

  triggerShake()
}

function resetGame() {
  gameState.value = 'idle'
  playerHealth.value = 100
  enemyHealth.value = 100
}

onUnmounted(() => {
  if (gameInterval) clearInterval(gameInterval)
})
</script>

<style scoped>
.hog-enter-active {
  animation: hogSpawn 0.3s ease-out;
}

.hog-leave-active {
  animation: hogRun 0.7s ease-in forwards;
}

@keyframes hogSpawn {
  0% { transform: scale(0) rotate(-180deg); }
  100% { transform: scale(1) rotate(0); }
}

@keyframes hogRun {
  0% { transform: translateY(0); opacity: 1; }
  100% { transform: translateY(-200px); opacity: 0; }
}

.hog-scream-enter-active {
  animation: screamIn 0.3s ease-out;
}

.hog-scream-leave-active {
  animation: screamOut 0.2s ease-in;
}

@keyframes screamIn {
  0% { transform: scale(0) rotate(-10deg); opacity: 0; }
  50% { transform: scale(1.2) rotate(5deg); }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

@keyframes screamOut {
  0% { opacity: 1; }
  100% { opacity: 0; transform: scale(1.5); }
}
</style>
