<template>
  <div class="text-center">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      😭 EMOTE THERAPY 😭
    </h1>
    <p class="text-purple-300 text-xl mb-8">Process your BM trauma in a safe space</p>

    <!-- Therapy Room -->
    <div class="max-w-2xl mx-auto">
      <!-- Mental Health Bar -->
      <div class="card-clash mb-6 py-4">
        <p class="text-lg mb-2">🧠 Mental Health Status</p>
        <div class="w-full bg-gray-700 rounded-full h-6 overflow-hidden">
          <div
            class="h-full transition-all duration-300"
            :class="mentalHealthColor"
            :style="{ width: mentalHealth + '%' }"
          ></div>
        </div>
        <p class="text-sm mt-2" :class="mentalHealthTextColor">
          {{ mentalHealthStatus }}
        </p>
      </div>

      <!-- Game Area -->
      <div v-if="gameState === 'idle'" class="card-clash py-12">
        <div class="text-8xl mb-4">🛋️</div>
        <p class="text-xl text-purple-300 mb-4">Welcome to Emote Therapy</p>
        <p class="text-gray-400 mb-6">Survive 30 seconds of toxic emotes by selecting the right response</p>
        <button @click="startGame" class="btn-clash text-xl">
          🧘 BEGIN SESSION 🧘
        </button>
      </div>

      <div v-if="gameState === 'playing'" class="relative">
        <!-- Opponent's Emote -->
        <div class="card-clash py-8 mb-6">
          <p class="text-gray-400 mb-4">Opponent is spamming:</p>
          <div
            class="text-9xl emote-pop"
            :key="currentEmote.id"
          >
            {{ currentEmote.emoji }}
          </div>
          <p class="text-xl mt-4 text-red-400">{{ currentEmote.meaning }}</p>
        </div>

        <!-- Response Options -->
        <div class="grid grid-cols-2 gap-4">
          <button
            v-for="response in responses"
            :key="response.id"
            @click="selectResponse(response)"
            class="card-clash py-6 hover:scale-105 transition-transform cursor-pointer
                   hover:border-yellow-500"
          >
            <div class="text-5xl mb-2">{{ response.emoji }}</div>
            <p class="text-sm text-purple-300">{{ response.label }}</p>
          </button>
        </div>

        <!-- Timer -->
        <div class="mt-6">
          <p class="text-2xl text-yellow-400">⏱️ {{ timeLeft.toFixed(1) }}s</p>
          <p class="text-sm text-gray-400">Survive the BM!</p>
        </div>
      </div>

      <!-- Game Over -->
      <div v-if="gameState === 'ended'" class="card-clash py-12">
        <div class="text-8xl mb-4">{{ survived ? '🧘' : '😵' }}</div>
        <h2 class="text-4xl text-stroke mb-4" :class="survived ? 'text-green-400' : 'text-red-400'">
          {{ survived ? 'SESSION COMPLETE!' : 'MENTAL BREAKDOWN!' }}
        </h2>
        <p class="text-xl text-purple-300 mb-4">
          You {{ survived ? 'survived' : 'endured' }} {{ emotesReceived }} toxic emotes
        </p>
        <p class="text-lg text-gray-400 italic mb-6">
          {{ survived
            ? "Therapist: 'Great progress! Have you considered... touching grass?'"
            : "Therapist: 'We'll need more sessions. Many more.'" }}
        </p>
        <button @click="resetGame" class="btn-clash">
          🔄 ANOTHER SESSION
        </button>
      </div>
    </div>

    <!-- Floating emotes chaos -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden">
      <div
        v-for="floater in floatingEmotes"
        :key="floater.id"
        class="absolute text-4xl animate-float"
        :style="{
          left: floater.x + '%',
          top: floater.y + '%',
          animationDelay: floater.delay + 's',
          opacity: 0.3
        }"
      >
        {{ floater.emoji }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

const gameState = ref('idle')
const mentalHealth = ref(100)
const timeLeft = ref(30)
const emotesReceived = ref(0)
const survived = ref(false)

const toxicEmotes = [
  { emoji: '😂', meaning: '"You\'re trash and I\'m laughing"', counter: 'ignore' },
  { emoji: '😭', meaning: '"Crying because you\'re so bad"', counter: 'mute' },
  { emoji: '🥱', meaning: '"You bore me with your skill level"', counter: 'breathe' },
  { emoji: '👍', meaning: '"Sarcastic good game"', counter: 'ignore' },
  { emoji: '😏', meaning: '"I\'m so much better than you"', counter: 'mute' },
  { emoji: '🤡', meaning: '"You are literally a clown"', counter: 'breathe' },
  { emoji: '💀', meaning: '"Dead. Like your tower."', counter: 'ignore' },
  { emoji: '👑', meaning: '"Bow to me, peasant"', counter: 'mute' },
]

const responseOptions = [
  { id: 'ignore', emoji: '🙈', label: 'Ignore It' },
  { id: 'mute', emoji: '🔇', label: 'Mute Button' },
  { id: 'breathe', emoji: '🧘', label: 'Deep Breath' },
  { id: 'rage', emoji: '🤬', label: 'RAGE BACK' },
]

const currentEmote = ref({ id: 0, emoji: '😂', meaning: '', counter: 'ignore' })
const responses = ref([...responseOptions])
const floatingEmotes = ref([])

let gameInterval = null
let emoteInterval = null
let emoteId = 0

const mentalHealthColor = computed(() => {
  if (mentalHealth.value > 60) return 'bg-gradient-to-r from-green-500 to-green-600'
  if (mentalHealth.value > 30) return 'bg-gradient-to-r from-yellow-500 to-orange-500'
  return 'bg-gradient-to-r from-red-500 to-red-700'
})

const mentalHealthTextColor = computed(() => {
  if (mentalHealth.value > 60) return 'text-green-400'
  if (mentalHealth.value > 30) return 'text-yellow-400'
  return 'text-red-400'
})

const mentalHealthStatus = computed(() => {
  if (mentalHealth.value > 80) return 'Zen Master 🧘'
  if (mentalHealth.value > 60) return 'Slightly Annoyed 😤'
  if (mentalHealth.value > 40) return 'Tilting Hard 😠'
  if (mentalHealth.value > 20) return 'MAXIMUM TILT 🤯'
  return 'Phone Throwing Imminent 📱💥'
})

function startGame() {
  gameState.value = 'playing'
  mentalHealth.value = 100
  timeLeft.value = 30
  emotesReceived.value = 0
  floatingEmotes.value = []

  spawnNewEmote()

  gameInterval = setInterval(() => {
    timeLeft.value -= 0.1

    // Passive mental drain from toxic environment
    mentalHealth.value = Math.max(0, mentalHealth.value - 0.2)

    if (timeLeft.value <= 0 || mentalHealth.value <= 0) {
      endGame()
    }
  }, 100)

  emoteInterval = setInterval(spawnNewEmote, 2500)
}

function spawnNewEmote() {
  const emote = toxicEmotes[Math.floor(Math.random() * toxicEmotes.length)]
  currentEmote.value = { ...emote, id: emoteId++ }
  emotesReceived.value++

  // Add to floating chaos
  floatingEmotes.value.push({
    id: emoteId,
    emoji: emote.emoji,
    x: Math.random() * 90,
    y: Math.random() * 90,
    delay: Math.random() * 2,
  })

  // Limit floating emotes
  if (floatingEmotes.value.length > 15) {
    floatingEmotes.value.shift()
  }
}

function selectResponse(response) {
  if (response.id === 'rage') {
    // Raging makes it worse!
    mentalHealth.value = Math.max(0, mentalHealth.value - 25)

    // Add extra floating emotes for chaos
    for (let i = 0; i < 5; i++) {
      floatingEmotes.value.push({
        id: emoteId++,
        emoji: toxicEmotes[Math.floor(Math.random() * toxicEmotes.length)].emoji,
        x: Math.random() * 90,
        y: Math.random() * 90,
        delay: Math.random(),
      })
    }
  } else if (response.id === currentEmote.value.counter) {
    // Correct response heals!
    mentalHealth.value = Math.min(100, mentalHealth.value + 10)
  } else {
    // Wrong response hurts a little
    mentalHealth.value = Math.max(0, mentalHealth.value - 5)
  }

  spawnNewEmote()
}

function endGame() {
  clearInterval(gameInterval)
  clearInterval(emoteInterval)
  gameState.value = 'ended'
  survived.value = mentalHealth.value > 0
}

function resetGame() {
  gameState.value = 'idle'
  floatingEmotes.value = []
}

onUnmounted(() => {
  if (gameInterval) clearInterval(gameInterval)
  if (emoteInterval) clearInterval(emoteInterval)
})
</script>
