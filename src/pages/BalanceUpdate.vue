<template>
  <div class="text-center">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      ⚖️ BALANCE UPDATE ⚖️
    </h1>
    <p class="text-purple-300 text-xl mb-8">Your favorite card will never be the same</p>

    <div class="max-w-2xl mx-auto">
      <!-- Pre-game: Select Your Main -->
      <div v-if="gameState === 'selecting'" class="card-clash py-8">
        <h2 class="text-2xl text-yellow-400 mb-6">Choose Your Main Card</h2>
        <p class="text-gray-400 mb-6">Pick the card you've invested everything into...</p>

        <div class="grid grid-cols-4 gap-3 mb-6">
          <button
            v-for="card in availableCards"
            :key="card.name"
            @click="selectMainCard(card)"
            class="card-clash p-4 hover:border-yellow-500 transition-all"
            :class="{ 'border-yellow-500 scale-105': selectedCard?.name === card.name }"
          >
            <div class="text-4xl mb-1">{{ card.emoji }}</div>
            <p class="text-xs">{{ card.name }}</p>
          </button>
        </div>

        <button
          v-if="selectedCard"
          @click="startGame"
          class="btn-clash text-xl"
        >
          📜 SEE BALANCE NOTES 📜
        </button>
      </div>

      <!-- Balance Reveal -->
      <div v-if="gameState === 'revealing'" class="space-y-6">
        <!-- Your Card -->
        <div class="card-clash py-8">
          <p class="text-gray-400 mb-2">Your maxed-out main:</p>
          <div class="text-8xl mb-2">{{ selectedCard.emoji }}</div>
          <p class="text-2xl text-yellow-400">{{ selectedCard.name }}</p>
          <p class="text-sm text-gray-500">200,000 gold invested. 3 years of requests.</p>
        </div>

        <!-- Balance Notes -->
        <div class="card-clash py-6">
          <div class="flex items-center justify-center gap-2 mb-6">
            <span class="text-3xl">📜</span>
            <h3 class="text-xl text-yellow-400">BALANCE CHANGES</h3>
            <span class="text-3xl">📜</span>
          </div>

          <div class="space-y-4">
            <transition-group name="nerf">
              <div
                v-for="(change, i) in revealedChanges"
                :key="i"
                class="bg-gray-800/50 rounded-lg p-4 text-left"
                :class="{ 'border-2 border-red-500': change.isYourCard }"
              >
                <div class="flex items-center gap-3">
                  <span class="text-3xl">{{ change.emoji }}</span>
                  <div class="flex-1">
                    <p class="text-white">{{ change.card }}</p>
                    <p
                      class="text-sm"
                      :class="change.type === 'buff' ? 'text-green-400' : 'text-red-400'"
                    >
                      {{ change.type === 'buff' ? '▲' : '▼' }} {{ change.stat }}
                    </p>
                  </div>
                  <span
                    class="text-2xl"
                    :class="change.type === 'buff' ? 'text-green-400' : 'text-red-400'"
                  >
                    {{ change.type === 'buff' ? '💪' : '💀' }}
                  </span>
                </div>

                <p v-if="change.isYourCard" class="text-sm text-red-400 mt-2 italic">
                  "{{ change.playerReaction }}"
                </p>
              </div>
            </transition-group>
          </div>

          <button
            v-if="!allRevealed"
            @click="revealNext"
            class="btn-clash mt-6"
          >
            📖 REVEAL NEXT CHANGE
          </button>
        </div>

        <!-- Your Reaction -->
        <div v-if="yourCardRevealed" class="card-clash py-8">
          <h3 class="text-xl text-red-400 mb-4">YOUR REACTION</h3>

          <div class="grid gap-3">
            <button
              v-for="reaction in reactions"
              :key="reaction.id"
              @click="selectReaction(reaction)"
              class="card-clash p-4 text-left hover:border-yellow-500 transition-all"
            >
              <div class="flex items-center gap-3">
                <span class="text-3xl">{{ reaction.emoji }}</span>
                <div>
                  <p class="text-white">{{ reaction.text }}</p>
                  <p class="text-xs text-gray-500">{{ reaction.outcome }}</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Result -->
      <div v-if="gameState === 'result'" class="card-clash py-12">
        <div class="text-8xl mb-4">{{ resultEmoji }}</div>
        <h2 class="text-3xl text-stroke mb-4" :class="resultColor">
          {{ resultTitle }}
        </h2>
        <p class="text-lg text-gray-300 mb-6">{{ resultMessage }}</p>

        <div class="bg-gray-800/50 rounded-lg p-4 mb-6">
          <p class="text-sm text-gray-400">Community response:</p>
          <div class="flex justify-center gap-4 mt-2">
            <div class="text-center">
              <p class="text-2xl">{{ communityLikes }}K</p>
              <p class="text-xs text-gray-500">👍</p>
            </div>
            <div class="text-center">
              <p class="text-2xl">{{ communityAngry }}K</p>
              <p class="text-xs text-gray-500">😠</p>
            </div>
            <div class="text-center">
              <p class="text-2xl">{{ communityQuit }}</p>
              <p class="text-xs text-gray-500">🚪 Quit</p>
            </div>
          </div>
        </div>

        <button @click="resetGame" class="btn-clash">
          🔄 NEW BALANCE UPDATE
        </button>
      </div>
    </div>

    <!-- Flying nerf hammer -->
    <div
      v-if="showNerfHammer"
      class="fixed inset-0 flex items-center justify-center pointer-events-none z-50"
    >
      <div class="text-9xl animate-bounce">🔨</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const gameState = ref('selecting')
const selectedCard = ref(null)
const revealedChanges = ref([])
const yourCardRevealed = ref(false)
const allRevealed = ref(false)
const showNerfHammer = ref(false)
const resultEmoji = ref('')
const resultTitle = ref('')
const resultMessage = ref('')
const resultColor = ref('')
const communityLikes = ref(0)
const communityAngry = ref(0)
const communityQuit = ref(0)

const availableCards = [
  { name: 'Hog Rider', emoji: '🐗' },
  { name: 'Mega Knight', emoji: '🦍' },
  { name: 'E-Barbs', emoji: '⚡' },
  { name: 'Royal Giant', emoji: '👹' },
  { name: 'Wizard', emoji: '🧙' },
  { name: 'Balloon', emoji: '🎈' },
  { name: 'Witch', emoji: '🧹' },
  { name: 'Golem', emoji: '🗿' },
]

const otherCards = [
  { name: 'Knight', emoji: '🗡️' },
  { name: 'Musketeer', emoji: '🔫' },
  { name: 'Giant', emoji: '👤' },
  { name: 'Mini PEKKA', emoji: '🤖' },
  { name: 'Valkyrie', emoji: '💃' },
  { name: 'Prince', emoji: '🐴' },
  { name: 'Baby Dragon', emoji: '🐲' },
  { name: 'Skeleton Army', emoji: '💀' },
]

const buffStats = [
  'Damage +10%',
  'Hit Speed +0.2s faster',
  'HP +8%',
  'Range +0.5 tiles',
  'Spawn time -0.5s',
]

const nerfStats = [
  'Damage -15%',
  'Hit Speed -0.3s slower',
  'HP -20%',
  'Elixir cost +1',
  'Attack speed -25%',
  'Now dies to Fireball',
  'Range reduced to melee',
  'First hit slower',
]

const playerReactions = [
  "200K GOLD WASTED",
  "Time to quit",
  "WHY SUPERCELL WHY",
  "I spent 3 YEARS maxing this",
  "This card is DEAD",
  "Uninstalling",
  "Back to Brawl Stars",
]

const reactions = [
  { id: 'rage', emoji: '🤬', text: 'Post angry rant on Reddit', outcome: 'Downvoted to oblivion' },
  { id: 'quit', emoji: '🚪', text: 'Threaten to quit (again)', outcome: 'You\'ll be back tomorrow' },
  { id: 'adapt', emoji: '🧠', text: 'Adapt and find a new deck', outcome: 'The healthy choice' },
  { id: 'whale', emoji: '🐋', text: 'Max out a different card', outcome: '$199.99 later...' },
]

let changePool = []
let revealIndex = 0

function selectMainCard(card) {
  selectedCard.value = card
}

function startGame() {
  gameState.value = 'revealing'
  revealedChanges.value = []
  yourCardRevealed.value = false
  allRevealed.value = false
  revealIndex = 0

  // Generate changes - your card always gets nerfed
  changePool = []

  // Add some buffs to random cards
  const shuffledOthers = [...otherCards].sort(() => Math.random() - 0.5)
  for (let i = 0; i < 3; i++) {
    changePool.push({
      card: shuffledOthers[i].name,
      emoji: shuffledOthers[i].emoji,
      stat: buffStats[Math.floor(Math.random() * buffStats.length)],
      type: 'buff',
      isYourCard: false,
    })
  }

  // Add your card nerf (the main event)
  changePool.push({
    card: selectedCard.value.name,
    emoji: selectedCard.value.emoji,
    stat: nerfStats[Math.floor(Math.random() * nerfStats.length)],
    type: 'nerf',
    isYourCard: true,
    playerReaction: playerReactions[Math.floor(Math.random() * playerReactions.length)],
  })

  // Add more nerfs to other cards
  for (let i = 3; i < 5; i++) {
    changePool.push({
      card: shuffledOthers[i].name,
      emoji: shuffledOthers[i].emoji,
      stat: nerfStats[Math.floor(Math.random() * nerfStats.length)],
      type: 'nerf',
      isYourCard: false,
    })
  }

  // Shuffle but keep your card somewhere in the middle
  const yourIndex = changePool.findIndex(c => c.isYourCard)
  const yourChange = changePool.splice(yourIndex, 1)[0]
  changePool = changePool.sort(() => Math.random() - 0.5)
  changePool.splice(2 + Math.floor(Math.random() * 2), 0, yourChange)
}

function revealNext() {
  if (revealIndex >= changePool.length) {
    allRevealed.value = true
    return
  }

  const change = changePool[revealIndex]
  revealedChanges.value.push(change)

  if (change.isYourCard) {
    yourCardRevealed.value = true
    showNerfHammer.value = true
    setTimeout(() => showNerfHammer.value = false, 1500)
  }

  revealIndex++

  if (revealIndex >= changePool.length) {
    allRevealed.value = true
  }
}

function selectReaction(reaction) {
  communityLikes.value = Math.floor(Math.random() * 50 + 10)
  communityAngry.value = Math.floor(Math.random() * 100 + 50)
  communityQuit.value = Math.floor(Math.random() * 10000 + 5000)

  if (reaction.id === 'adapt') {
    resultEmoji.value = '🧘'
    resultTitle.value = 'EVOLVED'
    resultMessage.value = 'You switched to Log Bait. It felt dirty but necessary.'
    resultColor.value = 'text-green-400'
  } else if (reaction.id === 'quit') {
    resultEmoji.value = '🚪'
    resultTitle.value = 'SEE YOU TOMORROW'
    resultMessage.value = 'You said you\'d quit. You opened the app 3 hours later.'
    resultColor.value = 'text-yellow-400'
  } else if (reaction.id === 'rage') {
    resultEmoji.value = '📉'
    resultTitle.value = 'RATIO\'D'
    resultMessage.value = 'Your Reddit post got 2 upvotes and 47 "skill issue" comments.'
    resultColor.value = 'text-red-400'
  } else {
    resultEmoji.value = '💸'
    resultTitle.value = 'WHALE ACTIVATED'
    resultMessage.value = 'You maxed out Mega Knight. Next month it gets nerfed too.'
    resultColor.value = 'text-purple-400'
  }

  gameState.value = 'result'
}

function resetGame() {
  gameState.value = 'selecting'
  selectedCard.value = null
  revealedChanges.value = []
  yourCardRevealed.value = false
  allRevealed.value = false
}
</script>

<style scoped>
.nerf-enter-active {
  animation: slideDown 0.4s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
