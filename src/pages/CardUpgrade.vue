<template>
  <div class="text-center">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      💰 CARD UPGRADE 💰
    </h1>
    <p class="text-purple-300 text-xl mb-8">Watch your dreams (and gold) disappear</p>

    <div class="max-w-3xl mx-auto">
      <!-- Gold Display -->
      <div class="card-clash mb-6 py-4">
        <div class="flex items-center justify-center gap-4">
          <span class="text-5xl">🪙</span>
          <span
            class="text-5xl font-bold gold-shimmer"
            :class="{ 'animate-shake': goldShaking }"
          >
            {{ gold.toLocaleString() }}
          </span>
        </div>
        <p class="text-gray-400 mt-2">{{ goldStatus }}</p>
      </div>

      <!-- Card Grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div
          v-for="card in cards"
          :key="card.id"
          class="card-clash p-4 cursor-pointer transition-all hover:scale-105"
          :class="{ 'border-yellow-500 shadow-yellow-500/50': selectedCard?.id === card.id }"
          @click="selectCard(card)"
        >
          <div class="text-5xl mb-2">{{ card.emoji }}</div>
          <p class="text-sm font-bold text-yellow-400">{{ card.name }}</p>
          <p class="text-xs text-gray-400">Level {{ card.level }}</p>
          <div class="mt-2 text-xs">
            <span class="text-purple-400">{{ card.cards }}/{{ card.cardsNeeded }}</span>
          </div>
          <div class="w-full bg-gray-700 rounded-full h-2 mt-1">
            <div
              class="bg-purple-500 h-full rounded-full transition-all"
              :style="{ width: Math.min(100, (card.cards / card.cardsNeeded) * 100) + '%' }"
            ></div>
          </div>
        </div>
      </div>

      <!-- Upgrade Panel -->
      <div v-if="selectedCard" class="card-clash py-6">
        <div class="text-6xl mb-4">{{ selectedCard.emoji }}</div>
        <h3 class="text-2xl text-yellow-400 mb-2">{{ selectedCard.name }}</h3>
        <p class="text-purple-300 mb-4">Level {{ selectedCard.level }} → {{ selectedCard.level + 1 }}</p>

        <div class="flex items-center justify-center gap-8 mb-6">
          <div>
            <p class="text-gray-400 text-sm">Cards</p>
            <p :class="selectedCard.cards >= selectedCard.cardsNeeded ? 'text-green-400' : 'text-red-400'">
              {{ selectedCard.cards }} / {{ selectedCard.cardsNeeded }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 text-sm">Gold Cost</p>
            <p :class="gold >= selectedCard.goldCost ? 'text-green-400' : 'text-red-400'">
              🪙 {{ selectedCard.goldCost.toLocaleString() }}
            </p>
          </div>
        </div>

        <button
          @click="attemptUpgrade"
          class="btn-clash text-xl"
          :class="{ 'opacity-50': !canUpgrade }"
        >
          ⬆️ UPGRADE ⬆️
        </button>
      </div>

      <!-- Open Chest -->
      <div class="card-clash mt-6 py-6">
        <p class="text-xl mb-4">Need more cards?</p>
        <div
          class="text-8xl cursor-pointer hover:scale-110 transition-transform"
          :class="{ 'animate-bounce': !chestOpening }"
          @click="openChest"
        >
          {{ chestOpening ? '✨' : '📦' }}
        </div>
        <button
          @click="openChest"
          class="btn-clash mt-4"
          :disabled="chestOpening"
        >
          🔓 OPEN CHEST (Free!)
        </button>
      </div>

      <!-- Chest Results -->
      <transition name="chest">
        <div v-if="chestResults.length > 0" class="card-clash mt-6 py-6">
          <h3 class="text-2xl text-yellow-400 mb-4">You got:</h3>
          <div class="flex flex-wrap justify-center gap-4">
            <div
              v-for="(result, i) in chestResults"
              :key="i"
              class="text-center emote-pop"
              :style="{ animationDelay: i * 0.1 + 's' }"
            >
              <div class="text-4xl">{{ result.emoji }}</div>
              <p class="text-xs text-gray-400">+{{ result.count }}</p>
            </div>
          </div>
          <p class="text-red-400 mt-4 text-sm italic">{{ chestMessage }}</p>
        </div>
      </transition>
    </div>

    <!-- Floating Gold Loss Animation -->
    <transition-group name="gold-float">
      <div
        v-for="loss in goldLosses"
        :key="loss.id"
        class="fixed text-2xl text-red-500 font-bold pointer-events-none"
        :style="{ left: loss.x + 'px', top: loss.y + 'px' }"
      >
        -{{ loss.amount.toLocaleString() }} 🪙
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const gold = ref(100000)
const goldShaking = ref(false)
const chestOpening = ref(false)
const chestResults = ref([])
const chestMessage = ref('')
const selectedCard = ref(null)
const goldLosses = ref([])
let lossId = 0

const cards = ref([
  { id: 1, name: 'Hog Rider', emoji: '🐗', level: 11, cards: 234, cardsNeeded: 400, goldCost: 50000 },
  { id: 2, name: 'Mega Knight', emoji: '🦍', level: 10, cards: 2, cardsNeeded: 10, goldCost: 75000 },
  { id: 3, name: 'E-Barbs', emoji: '⚡', level: 13, cards: 4999, cardsNeeded: 5000, goldCost: 100000 },
  { id: 4, name: 'Skeleton', emoji: '💀', level: 14, cards: 9999, cardsNeeded: 1, goldCost: 1 },
  { id: 5, name: 'Knight', emoji: '🗡️', level: 12, cards: 800, cardsNeeded: 800, goldCost: 35000 },
  { id: 6, name: 'Royal Giant', emoji: '👹', level: 14, cards: 99999, cardsNeeded: 1, goldCost: 666 },
  { id: 7, name: 'Wizard', emoji: '🧙', level: 9, cards: 15, cardsNeeded: 100, goldCost: 45000 },
  { id: 8, name: 'Balloon', emoji: '🎈', level: 11, cards: 50, cardsNeeded: 200, goldCost: 60000 },
])

const unwantedCards = [
  { emoji: '🪵', name: 'Log' },
  { emoji: '🧹', name: 'Witch' },
  { emoji: '🏹', name: 'Archers' },
  { emoji: '🔔', name: 'Bomb Tower' },
  { emoji: '❄️', name: 'Ice Spirit' },
  { emoji: '🪨', name: 'Goblin Hut' },
]

const chestMessages = [
  "Not a single card you actually use!",
  "RNG working as intended.",
  "Have you considered... buying gems?",
  "Your main deck cards are in another chest.",
  "Supercell thanks you for your patience.",
  "These cards will definitely help your Clan War deck nobody uses.",
]

const goldStatus = computed(() => {
  if (gold.value >= 75000) return "You're rich! For now..."
  if (gold.value >= 50000) return "Getting dangerously low..."
  if (gold.value >= 20000) return "One upgrade away from bankruptcy"
  if (gold.value > 0) return "Poverty speedrun any%"
  return "Congratulations! You have achieved True F2P Status."
})

const canUpgrade = computed(() => {
  if (!selectedCard.value) return false
  return gold.value >= selectedCard.value.goldCost &&
         selectedCard.value.cards >= selectedCard.value.cardsNeeded
})

function selectCard(card) {
  selectedCard.value = card
}

function attemptUpgrade() {
  if (!canUpgrade.value) {
    shakeGold()
    return
  }

  const cost = selectedCard.value.goldCost

  // Animate gold loss
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      goldLosses.value.push({
        id: lossId++,
        amount: Math.floor(cost / 5),
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 100,
        y: 200 + Math.random() * 50,
      })
      gold.value -= Math.floor(cost / 5)
    }, i * 200)
  }

  // Clean up floating losses
  setTimeout(() => {
    goldLosses.value = []
  }, 2000)

  // Upgrade the card
  setTimeout(() => {
    selectedCard.value.level++
    selectedCard.value.cards -= selectedCard.value.cardsNeeded
    selectedCard.value.cardsNeeded = Math.floor(selectedCard.value.cardsNeeded * 1.5)
    selectedCard.value.goldCost = Math.floor(selectedCard.value.goldCost * 1.3)
  }, 1000)

  shakeGold()
}

function shakeGold() {
  goldShaking.value = true
  setTimeout(() => goldShaking.value = false, 500)
}

function openChest() {
  if (chestOpening.value) return

  chestOpening.value = true
  chestResults.value = []

  setTimeout(() => {
    // Always give cards you DON'T want
    const results = []
    const numCards = 3 + Math.floor(Math.random() * 3)

    for (let i = 0; i < numCards; i++) {
      const unwanted = unwantedCards[Math.floor(Math.random() * unwantedCards.length)]
      results.push({
        emoji: unwanted.emoji,
        name: unwanted.name,
        count: 1 + Math.floor(Math.random() * 10),
      })
    }

    // Tiny chance to add ONE card you might want
    if (Math.random() < 0.1) {
      const wanted = cards.value[Math.floor(Math.random() * cards.value.length)]
      results.push({
        emoji: wanted.emoji,
        name: wanted.name,
        count: 1,
      })
    }

    // Add gold that's never enough
    results.push({
      emoji: '🪙',
      name: 'Gold',
      count: 50 + Math.floor(Math.random() * 100),
    })

    chestResults.value = results
    chestMessage.value = chestMessages[Math.floor(Math.random() * chestMessages.length)]
    chestOpening.value = false

    // Add the tiny gold
    gold.value += results[results.length - 1].count
  }, 1500)
}
</script>

<style scoped>
.chest-enter-active {
  animation: chestReveal 0.5s ease-out;
}

@keyframes chestReveal {
  0% { transform: scale(0); opacity: 0; }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

.gold-float-enter-active {
  animation: goldFloat 1.5s ease-out forwards;
}

@keyframes goldFloat {
  0% { transform: translateY(0); opacity: 1; }
  100% { transform: translateY(-100px); opacity: 0; }
}
</style>
