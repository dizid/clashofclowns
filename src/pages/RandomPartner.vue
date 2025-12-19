<template>
  <div class="text-center" :class="{ 'screen-shake': isShaking }">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      👥 2v2 RANDOM PARTNER 👥
    </h1>
    <p class="text-purple-300 text-xl mb-8">Experience true teamwork with strangers</p>

    <div class="max-w-2xl mx-auto">
      <!-- Pre-game: Partner Assignment -->
      <div v-if="gameState === 'idle'" class="card-clash py-12">
        <div class="text-8xl mb-4 animate-pulse">🎲</div>
        <h2 class="text-2xl text-yellow-400 mb-4">Finding Random Partner...</h2>
        <p class="text-gray-400 mb-6">Pray for someone competent</p>
        <button @click="findPartner" class="btn-clash text-xl">
          🤞 MATCH ME 🤞
        </button>
      </div>

      <!-- Partner Found -->
      <div v-if="gameState === 'matched'" class="card-clash py-8">
        <div class="text-6xl mb-4">{{ partner.avatar }}</div>
        <h2 class="text-2xl text-yellow-400 mb-2">{{ partner.name }}</h2>
        <p class="text-red-400 mb-4">{{ partner.title }}</p>

        <div class="bg-gray-800/50 rounded-xl p-4 mb-4">
          <p class="text-sm text-gray-400 mb-2">Their deck:</p>
          <div class="flex justify-center gap-2 text-2xl">
            <span v-for="(card, i) in partner.deck" :key="i" :title="card.name">
              {{ card.emoji }}
            </span>
          </div>
          <p class="text-xs text-red-400 mt-2">{{ partner.deckRoast }}</p>
        </div>

        <button @click="startGame" class="btn-clash">
          😰 START MATCH 😰
        </button>
      </div>

      <!-- Battle Phase -->
      <div v-if="gameState === 'playing'">
        <!-- Towers -->
        <div class="flex justify-between mb-4">
          <div class="card-clash py-4 px-6 flex-1 mr-2">
            <p class="text-xs text-gray-400">Enemy Team</p>
            <div class="w-full bg-gray-700 rounded-full h-3 mt-2">
              <div class="bg-red-500 h-full transition-all" :style="{ width: enemyHealth + '%' }"></div>
            </div>
          </div>
          <div class="card-clash py-4 px-6 flex-1 ml-2">
            <p class="text-xs text-gray-400">Your Team</p>
            <div class="w-full bg-gray-700 rounded-full h-3 mt-2">
              <div class="bg-blue-500 h-full transition-all" :style="{ width: teamHealth + '%' }"></div>
            </div>
          </div>
        </div>

        <!-- Partner Actions Feed -->
        <div class="card-clash py-6 mb-4 min-h-[200px]">
          <div class="flex items-center gap-2 mb-4 justify-center">
            <span class="text-3xl">{{ partner.avatar }}</span>
            <span class="text-yellow-400">{{ partner.name }}</span>
          </div>

          <transition name="action" mode="out-in">
            <div :key="currentAction.id" class="text-center">
              <p class="text-4xl mb-2">{{ currentAction.emoji }}</p>
              <p class="text-xl text-white mb-2">{{ currentAction.text }}</p>
              <p class="text-red-400 italic">"{{ currentAction.thought }}"</p>
            </div>
          </transition>
        </div>

        <!-- Your Response Options -->
        <p class="text-gray-400 mb-3">Your response:</p>
        <div class="grid grid-cols-2 gap-3 mb-4">
          <button
            v-for="response in responses"
            :key="response.id"
            @click="respond(response)"
            class="card-clash p-4 hover:border-yellow-500 transition-all"
          >
            <span class="text-3xl">{{ response.emoji }}</span>
            <p class="text-sm mt-1">{{ response.label }}</p>
          </button>
        </div>

        <!-- Sanity Meter -->
        <div class="mt-4">
          <p class="text-sm text-gray-400 mb-1">Your Sanity</p>
          <div class="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
            <div
              class="h-full transition-all"
              :class="sanity > 50 ? 'bg-green-500' : sanity > 25 ? 'bg-yellow-500' : 'bg-red-500'"
              :style="{ width: sanity + '%' }"
            ></div>
          </div>
          <p class="text-xs mt-1" :class="sanityStatus.color">{{ sanityStatus.text }}</p>
        </div>

        <p class="text-xl text-yellow-400 mt-4">⏱️ {{ timeLeft.toFixed(0) }}s</p>
      </div>

      <!-- Game Over -->
      <div v-if="gameState === 'ended'" class="card-clash py-12">
        <div class="text-8xl mb-4">{{ endEmoji }}</div>
        <h2 class="text-4xl text-stroke mb-4" :class="won ? 'text-green-400' : 'text-red-400'">
          {{ won ? 'SOMEHOW WON!' : 'PREDICTABLE LOSS' }}
        </h2>

        <div class="mb-6">
          <p class="text-xl text-purple-300 mb-2">Partner Performance:</p>
          <div class="flex justify-around">
            <div class="text-center">
              <p class="text-3xl">{{ partner.blunders }}</p>
              <p class="text-xs text-gray-400">Blunders</p>
            </div>
            <div class="text-center">
              <p class="text-3xl">{{ partner.ragequits }}</p>
              <p class="text-xs text-gray-400">Almost Quit</p>
            </div>
            <div class="text-center">
              <p class="text-3xl">{{ partner.bms }}</p>
              <p class="text-xs text-gray-400">BMs at YOU</p>
            </div>
          </div>
        </div>

        <p class="text-lg text-gray-400 italic mb-6">"{{ endQuote }}"</p>

        <button @click="resetGame" class="btn-clash">
          🔄 TRY ANOTHER RANDOM
        </button>
      </div>
    </div>

    <!-- Partner Emote Popup -->
    <transition name="emote-pop">
      <div
        v-if="partnerEmote"
        class="fixed top-1/4 right-10 text-8xl emote-pop"
      >
        {{ partnerEmote }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

const gameState = ref('idle')
const partner = ref({})
const sanity = ref(100)
const teamHealth = ref(100)
const enemyHealth = ref(100)
const timeLeft = ref(60)
const won = ref(false)
const currentAction = ref({ id: 0, emoji: '', text: '', thought: '' })
const partnerEmote = ref('')
const isShaking = ref(false)

let gameInterval = null
let actionInterval = null
let actionId = 0

const partners = [
  {
    name: 'xX_NoobMaster_Xx',
    avatar: '🤡',
    title: 'Professional Bridge Spammer',
    deck: [
      { emoji: '🦍', name: 'Mega Knight' },
      { emoji: '⚡', name: 'E-Barbs' },
      { emoji: '😡', name: 'Rage' },
      { emoji: '🧙', name: 'Wizard' },
      { emoji: '🧹', name: 'Witch' },
      { emoji: '👹', name: 'Royal Giant' },
      { emoji: '🎈', name: 'Balloon' },
      { emoji: '❄️', name: 'Freeze' },
    ],
    deckRoast: 'Average cost: 6.2 elixir. Zero synergy.',
    blunders: 0,
    ragequits: 0,
    bms: 0,
  },
  {
    name: 'GolemInTheBack',
    avatar: '🗿',
    title: 'Elixir Management Expert',
    deck: [
      { emoji: '🗿', name: 'Golem' },
      { emoji: '🗿', name: 'Golem Clone' },
      { emoji: '👼', name: 'Elixir Golem' },
      { emoji: '🦍', name: 'Mega Knight' },
      { emoji: '🐉', name: 'Lava Hound' },
      { emoji: '👹', name: 'Giant' },
      { emoji: '😡', name: 'Rage' },
      { emoji: '💀', name: 'Skeleton Army' },
    ],
    deckRoast: 'Places Golem at 2 elixir. Every. Time.',
    blunders: 0,
    ragequits: 0,
    bms: 0,
  },
  {
    name: 'AFKmaster',
    avatar: '😴',
    title: 'Bathroom Break Specialist',
    deck: [
      { emoji: '❓', name: '???' },
      { emoji: '❓', name: '???' },
      { emoji: '❓', name: '???' },
      { emoji: '❓', name: '???' },
      { emoji: '❓', name: '???' },
      { emoji: '❓', name: '???' },
      { emoji: '❓', name: '???' },
      { emoji: '❓', name: '???' },
    ],
    deckRoast: "You'll never see their deck. They won't play.",
    blunders: 0,
    ragequits: 0,
    bms: 0,
  },
]

const partnerActions = [
  { emoji: '🗿', text: 'Plays GOLEM in the back...', thought: "We're at 3 elixir but I believe" },
  { emoji: '💀', text: 'Drops Skeleton Army into Wizard', thought: "It'll work this time" },
  { emoji: '🦍', text: 'Mega Knight to counter Skeletons', thought: '+6 elixir trade WORTH' },
  { emoji: '😴', text: '...is AFK...', thought: '*bathroom break*' },
  { emoji: '⚡', text: 'E-Barbs at bridge with no support', thought: 'RAAAAAGE' },
  { emoji: '🎈', text: 'Naked Balloon into Musketeer', thought: 'Maybe they wont notice' },
  { emoji: '👹', text: 'Royal Giant first play', thought: 'This is peak gameplay' },
  { emoji: '😭', text: 'Spams crying emote AT YOU', thought: 'This is your fault somehow' },
  { emoji: '🧙', text: 'Wizard behind King Tower', thought: 'Big brain play incoming' },
  { emoji: '🤡', text: 'Mirror + Clone on a single Skeleton', thought: 'VALUE' },
  { emoji: '❄️', text: 'Freeze... nothing. Just the river.', thought: 'Prediction freeze' },
  { emoji: '😡', text: 'Rage on their own side', thought: 'My troops will be FASTER' },
]

const responses = [
  { id: 'help', emoji: '🆘', label: 'Try to Save It' },
  { id: 'emote', emoji: '😭', label: 'Cry Emote' },
  { id: 'accept', emoji: '🙏', label: 'Accept Fate' },
  { id: 'carry', emoji: '💪', label: 'Hard Carry' },
]

const sanityStatus = computed(() => {
  if (sanity.value > 75) return { text: 'Hopeful', color: 'text-green-400' }
  if (sanity.value > 50) return { text: 'Concerned', color: 'text-yellow-400' }
  if (sanity.value > 25) return { text: 'TILTED', color: 'text-orange-400' }
  return { text: 'MAXIMUM TILT', color: 'text-red-400' }
})

const endEmoji = computed(() => won.value ? '🎉' : '💀')

const endQuotes = [
  "Your partner has left the match.",
  "Matchmaking: 'You two seem compatible!'",
  "At least you got star points.",
  "Your partner is typing... (nothing happens)",
  "This counts toward your 2v2 wins (somehow).",
]

const endQuote = ref('')

function findPartner() {
  gameState.value = 'matched'
  partner.value = { ...partners[Math.floor(Math.random() * partners.length)] }
}

function startGame() {
  gameState.value = 'playing'
  sanity.value = 100
  teamHealth.value = 100
  enemyHealth.value = 100
  timeLeft.value = 60
  partner.value.blunders = 0
  partner.value.ragequits = 0
  partner.value.bms = 0

  triggerPartnerAction()

  gameInterval = setInterval(() => {
    timeLeft.value -= 0.1

    // Partner occasionally damages your own team
    if (Math.random() < 0.05) {
      teamHealth.value = Math.max(0, teamHealth.value - Math.random() * 5)
      shake()
    }

    // Random enemy damage from your plays
    if (Math.random() < 0.08) {
      enemyHealth.value = Math.max(0, enemyHealth.value - Math.random() * 3)
    }

    if (timeLeft.value <= 0 || teamHealth.value <= 0 || sanity.value <= 0) {
      endGame()
    }
  }, 100)

  actionInterval = setInterval(triggerPartnerAction, 3000)
}

function triggerPartnerAction() {
  const action = partnerActions[Math.floor(Math.random() * partnerActions.length)]
  currentAction.value = { ...action, id: actionId++ }

  partner.value.blunders++
  sanity.value = Math.max(0, sanity.value - 8)

  // Sometimes partner BMs you
  if (Math.random() < 0.3) {
    partner.value.bms++
    partnerEmote.value = ['😂', '😭', '🥱', '👎'][Math.floor(Math.random() * 4)]
    setTimeout(() => partnerEmote.value = '', 1500)
  }

  // Sometimes partner almost quits
  if (Math.random() < 0.2) {
    partner.value.ragequits++
  }
}

function respond(response) {
  if (response.id === 'carry') {
    enemyHealth.value = Math.max(0, enemyHealth.value - 15)
    sanity.value = Math.max(0, sanity.value - 5) // Carrying is exhausting
  } else if (response.id === 'help') {
    teamHealth.value = Math.min(100, teamHealth.value + 5)
  } else if (response.id === 'emote') {
    // Mutual BM
  } else if (response.id === 'accept') {
    sanity.value = Math.min(100, sanity.value + 10) // Inner peace
  }
}

function shake() {
  isShaking.value = true
  setTimeout(() => isShaking.value = false, 300)
}

function endGame() {
  clearInterval(gameInterval)
  clearInterval(actionInterval)
  gameState.value = 'ended'

  // Winning is rare
  won.value = enemyHealth.value <= 0 || (teamHealth.value > 0 && Math.random() < 0.2)
  endQuote.value = endQuotes[Math.floor(Math.random() * endQuotes.length)]
}

function resetGame() {
  gameState.value = 'idle'
}

onUnmounted(() => {
  if (gameInterval) clearInterval(gameInterval)
  if (actionInterval) clearInterval(actionInterval)
})
</script>

<style scoped>
.action-enter-active {
  animation: slideIn 0.3s ease-out;
}
.action-leave-active {
  animation: slideOut 0.2s ease-in;
}

@keyframes slideIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideOut {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(-20px); }
}

.emote-pop-enter-active {
  animation: popIn 0.3s ease-out;
}
.emote-pop-leave-active {
  animation: popOut 0.3s ease-in;
}

@keyframes popIn {
  from { transform: scale(0) rotate(-20deg); }
  to { transform: scale(1) rotate(0); }
}

@keyframes popOut {
  from { transform: scale(1); opacity: 1; }
  to { transform: scale(0.5); opacity: 0; }
}
</style>
