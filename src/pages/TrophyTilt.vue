<template>
  <div class="text-center" :class="{ 'screen-shake': isShaking }">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      📉 TROPHY TILT 📉
    </h1>
    <p class="text-purple-300 text-xl mb-8">Watch your progress disappear in real-time</p>

    <div class="max-w-2xl mx-auto">
      <!-- Trophy Display -->
      <div class="card-clash py-8 mb-6">
        <div class="text-6xl mb-2">🏆</div>
        <p
          class="text-6xl font-bold transition-all duration-300"
          :class="trophyColor"
        >
          {{ trophies.toLocaleString() }}
        </p>
        <p class="text-gray-400 mt-2">{{ currentArena }}</p>

        <!-- Trophy Graph -->
        <div class="mt-6 h-24 flex items-end justify-center gap-1">
          <div
            v-for="(point, i) in trophyHistory"
            :key="i"
            class="w-3 transition-all duration-300 rounded-t"
            :class="point.change >= 0 ? 'bg-green-500' : 'bg-red-500'"
            :style="{ height: Math.abs(point.change) * 2 + 'px' }"
          ></div>
        </div>
        <p class="text-xs text-gray-500 mt-2">Recent match history</p>
      </div>

      <!-- Pre-game -->
      <div v-if="gameState === 'idle'" class="card-clash py-12">
        <p class="text-xl text-gray-300 mb-4">You're on a {{ winStreak }}-game {{ winStreak > 0 ? 'WIN' : 'LOSE' }} streak</p>
        <p class="text-gray-400 mb-6">
          What could go wrong?
        </p>
        <button @click="startGame" class="btn-clash text-xl">
          🎮 FIND MATCH 🎮
        </button>
      </div>

      <!-- Searching -->
      <div v-if="gameState === 'searching'" class="card-clash py-12">
        <div class="text-6xl animate-spin mb-4">🔍</div>
        <p class="text-xl text-yellow-400 animate-pulse">Finding opponent...</p>
        <p class="text-sm text-gray-400 mt-2">Searching for someone at your skill level (lie)</p>
      </div>

      <!-- Match Preview -->
      <div v-if="gameState === 'preview'" class="card-clash py-8">
        <div class="flex justify-around items-center mb-6">
          <div class="text-center">
            <div class="text-5xl mb-2">🏰</div>
            <p class="text-blue-400">You</p>
            <p class="text-sm text-gray-400">Level {{ playerLevel }}</p>
          </div>
          <div class="text-4xl text-red-500 animate-pulse">VS</div>
          <div class="text-center">
            <div class="text-5xl mb-2">{{ opponent.avatar }}</div>
            <p class="text-red-400">{{ opponent.name }}</p>
            <p class="text-sm text-gray-400">Level {{ opponent.level }}</p>
          </div>
        </div>

        <div class="bg-gray-800/50 rounded-lg p-4 mb-4">
          <p class="text-sm text-gray-400 mb-2">Their deck:</p>
          <div class="flex justify-center gap-2 text-2xl">
            <span v-for="card in opponent.deck" :key="card">{{ card }}</span>
          </div>
          <p class="text-xs text-red-400 mt-2">{{ opponent.deckDescription }}</p>
        </div>

        <p class="text-lg text-yellow-400 mb-2">🏆 +/- {{ matchStakes }} trophies</p>
        <p class="text-sm text-gray-500 italic mb-4">"{{ opponent.quote }}"</p>

        <button @click="playMatch" class="btn-clash">
          ⚔️ BATTLE ⚔️
        </button>
      </div>

      <!-- Match Result -->
      <div v-if="gameState === 'result'" class="card-clash py-12">
        <div class="text-8xl mb-4">{{ lastResult.emoji }}</div>
        <h2
          class="text-4xl text-stroke mb-4"
          :class="lastResult.won ? 'text-green-400' : 'text-red-400'"
        >
          {{ lastResult.title }}
        </h2>

        <p class="text-3xl mb-4" :class="lastResult.won ? 'text-green-400' : 'text-red-400'">
          {{ lastResult.won ? '+' : '' }}{{ lastResult.trophyChange }} 🏆
        </p>

        <p class="text-lg text-gray-400 italic mb-6">"{{ lastResult.message }}"</p>

        <div class="flex justify-center gap-4">
          <button @click="startGame" class="btn-clash">
            🔄 REMATCH
          </button>
          <button @click="stopPlaying" class="btn-clash bg-gradient-to-b from-red-600 to-red-800">
            🛑 STOP (RECOMMENDED)
          </button>
        </div>
      </div>

      <!-- Quit Confirmation (Wisdom) -->
      <div v-if="gameState === 'quitting'" class="card-clash py-12">
        <div class="text-8xl mb-4">🧘</div>
        <h2 class="text-3xl text-green-400 mb-4">WISE CHOICE</h2>
        <p class="text-lg text-gray-300 mb-2">
          You ended at <span class="text-yellow-400">{{ trophies.toLocaleString() }}</span> trophies
        </p>
        <p class="text-sm text-gray-400 mb-6">
          Session: {{ sessionWins }}W - {{ sessionLosses }}L
          ({{ sessionTrophyChange >= 0 ? '+' : '' }}{{ sessionTrophyChange }} 🏆)
        </p>
        <p class="text-lg text-purple-300 italic mb-6">"The only winning move is not to play."</p>

        <button @click="resetAll" class="btn-clash">
          🔄 PLAY AGAIN ANYWAY
        </button>
      </div>

      <!-- Tilt Meter -->
      <div v-if="gameState !== 'idle' && gameState !== 'quitting'" class="mt-6">
        <p class="text-sm text-gray-400 mb-1">Tilt Level</p>
        <div class="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
          <div
            class="h-full transition-all duration-500"
            :class="tiltColor"
            :style="{ width: tiltLevel + '%' }"
          ></div>
        </div>
        <p class="text-xs mt-1" :class="tiltColor.replace('bg-', 'text-').replace('-500', '-400')">
          {{ tiltStatus }}
        </p>
      </div>
    </div>

    <!-- Trophy Loss Animation -->
    <transition-group name="trophy-fall">
      <div
        v-for="loss in trophyLosses"
        :key="loss.id"
        class="fixed text-4xl pointer-events-none"
        :style="{ left: loss.x + 'px', top: loss.y + 'px' }"
      >
        🏆
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const trophies = ref(5500)
const playerLevel = ref(12)
const winStreak = ref(3)
const gameState = ref('idle')
const tiltLevel = ref(0)
const isShaking = ref(false)
const trophyLosses = ref([])
const trophyHistory = ref([])
const sessionWins = ref(0)
const sessionLosses = ref(0)
const sessionTrophyChange = ref(0)
const opponent = ref({})
const matchStakes = ref(30)
const lastResult = ref({})
let lossId = 0

const arenas = [
  { min: 0, name: 'Goblin Stadium' },
  { min: 400, name: 'Bone Pit' },
  { min: 800, name: 'Barbarian Bowl' },
  { min: 1100, name: "P.E.K.K.A's Playhouse" },
  { min: 1400, name: 'Spell Valley' },
  { min: 1700, name: "Builder's Workshop" },
  { min: 2000, name: 'Royal Arena' },
  { min: 2300, name: 'Frozen Peak' },
  { min: 2600, name: 'Jungle Arena' },
  { min: 3000, name: 'Hog Mountain' },
  { min: 4000, name: 'Legendary Arena' },
  { min: 5000, name: "Challenger I" },
  { min: 5300, name: "Challenger II" },
  { min: 5600, name: "Challenger III" },
  { min: 6000, name: "Champion" },
]

const opponents = [
  {
    name: 'MegaKnight_Lover',
    avatar: '🦍',
    level: 14,
    deck: ['🦍', '⚡', '😡', '🧙', '🧹', '❄️', '🎈', '👹'],
    deckDescription: 'The classic mid-ladder special',
    quote: '*drops MK on everything*',
    winChance: 0.3,
  },
  {
    name: 'LogBait_Tryhard',
    avatar: '🪵',
    level: 13,
    deck: ['🪵', '👸', '🚀', '👺', '🗡️', '💣', '🏰', '⚡'],
    deckDescription: 'Copied from a 3-year-old YouTube video',
    quote: "Let me cycle back to Princess real quick",
    winChance: 0.45,
  },
  {
    name: 'CycleGod2000',
    avatar: '🐗',
    level: 14,
    deck: ['🐗', '🔥', '❄️', '💀', '🪵', '🏹', '🗡️', '🎯'],
    deckDescription: '2.6 Hog Cycle, because skill',
    quote: "Hog Rider go brrr",
    winChance: 0.4,
  },
  {
    name: 'F2P_BTW',
    avatar: '💪',
    level: 11,
    deck: ['🗡️', '🏹', '💀', '👺', '🔥', '🏰', '🎯', '💣'],
    deckDescription: 'Actually decent, just underleveled',
    quote: "I've been playing for 6 years",
    winChance: 0.65,
  },
  {
    name: 'xX_Pro_Xx',
    avatar: '👑',
    level: 14,
    deck: ['⚡', '🎭', '👻', '🪵', '🧊', '💀', '🏹', '🔥'],
    deckDescription: 'Top ladder deck, max everything',
    quote: "I'm on a 15-game win streak",
    winChance: 0.15,
  },
]

const currentArena = computed(() => {
  for (let i = arenas.length - 1; i >= 0; i--) {
    if (trophies.value >= arenas[i].min) return arenas[i].name
  }
  return arenas[0].name
})

const trophyColor = computed(() => {
  if (trophies.value >= 6000) return 'text-yellow-400'
  if (trophies.value >= 5000) return 'text-purple-400'
  return 'text-gray-300'
})

const tiltColor = computed(() => {
  if (tiltLevel.value < 30) return 'bg-green-500'
  if (tiltLevel.value < 60) return 'bg-yellow-500'
  if (tiltLevel.value < 80) return 'bg-orange-500'
  return 'bg-red-500'
})

const tiltStatus = computed(() => {
  if (tiltLevel.value < 30) return 'Calm'
  if (tiltLevel.value < 60) return 'Frustrated'
  if (tiltLevel.value < 80) return 'TILTED'
  return 'MAXIMUM TILT - STOP PLAYING'
})

function startGame() {
  gameState.value = 'searching'

  setTimeout(() => {
    opponent.value = { ...opponents[Math.floor(Math.random() * opponents.length)] }
    matchStakes.value = 25 + Math.floor(Math.random() * 15)
    gameState.value = 'preview'
  }, 1500)
}

function playMatch() {
  gameState.value = 'searching'

  setTimeout(() => {
    // Tilt affects win chance
    const tiltPenalty = tiltLevel.value * 0.003
    const adjustedChance = Math.max(0.1, opponent.value.winChance - tiltPenalty)
    const won = Math.random() < adjustedChance

    const trophyChange = won ? matchStakes.value : -matchStakes.value
    trophies.value = Math.max(0, trophies.value + trophyChange)

    // Track history
    trophyHistory.value.push({ change: trophyChange })
    if (trophyHistory.value.length > 15) trophyHistory.value.shift()

    // Update session stats
    if (won) {
      sessionWins.value++
      winStreak.value = Math.max(1, winStreak.value + 1)
      tiltLevel.value = Math.max(0, tiltLevel.value - 15)
    } else {
      sessionLosses.value++
      winStreak.value = Math.min(-1, winStreak.value - 1)
      tiltLevel.value = Math.min(100, tiltLevel.value + 20)
      shake()
      spawnTrophyLoss()
    }

    sessionTrophyChange.value += trophyChange

    // Result
    lastResult.value = {
      won,
      emoji: won ? '🎉' : '💀',
      title: won ? 'VICTORY!' : getDefeatTitle(),
      trophyChange,
      message: won ? getWinMessage() : getLoseMessage(),
    }

    gameState.value = 'result'
  }, 2000)
}

function getDefeatTitle() {
  const titles = ['DEFEAT', 'CRUSHED', 'DESTROYED', 'OBLITERATED', 'SKILL ISSUE']
  return titles[Math.floor(Math.random() * titles.length)]
}

function getWinMessage() {
  const msgs = [
    "Nice! Keep going (bad idea)",
    "You're on fire! (cooling off soon)",
    "The algorithm will correct this",
    "Enjoy it while it lasts",
  ]
  return msgs[Math.floor(Math.random() * msgs.length)]
}

function getLoseMessage() {
  const msgs = [
    "Maybe one more game will fix it",
    "You were just unlucky (cope)",
    "Matchmaking is fine (lie)",
    "Their cards were overleveled (truth)",
    "You'll win the next one (doubt)",
    "Time to switch decks mid-tilt (terrible idea)",
  ]
  return msgs[Math.floor(Math.random() * msgs.length)]
}

function shake() {
  isShaking.value = true
  setTimeout(() => isShaking.value = false, 500)
}

function spawnTrophyLoss() {
  for (let i = 0; i < 3; i++) {
    trophyLosses.value.push({
      id: lossId++,
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 200,
      y: 150,
    })
  }

  setTimeout(() => {
    trophyLosses.value = []
  }, 2000)
}

function stopPlaying() {
  gameState.value = 'quitting'
}

function resetAll() {
  trophies.value = 5500
  tiltLevel.value = 0
  sessionWins.value = 0
  sessionLosses.value = 0
  sessionTrophyChange.value = 0
  trophyHistory.value = []
  winStreak.value = 3
  gameState.value = 'idle'
}
</script>

<style scoped>
.trophy-fall-enter-active {
  animation: fall 2s ease-in forwards;
}

@keyframes fall {
  0% { transform: translateY(0) rotate(0); opacity: 1; }
  100% { transform: translateY(500px) rotate(360deg); opacity: 0; }
}
</style>
