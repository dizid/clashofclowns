<template>
  <div class="text-center">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      ✨ LEGENDARY LUCK ✨
    </h1>
    <p class="text-purple-300 text-xl mb-8">The card you want is in another chest</p>

    <div class="max-w-2xl mx-auto">
      <!-- Stats -->
      <div class="flex justify-around mb-6">
        <div class="card-clash py-4 px-6">
          <p class="text-3xl gold-shimmer">{{ gems.toLocaleString() }}</p>
          <p class="text-xs text-gray-400">💎 Gems</p>
        </div>
        <div class="card-clash py-4 px-6">
          <p class="text-3xl text-purple-400">{{ chestsOpened }}</p>
          <p class="text-xs text-gray-400">📦 Chests Opened</p>
        </div>
        <div class="card-clash py-4 px-6">
          <p class="text-3xl text-yellow-400">{{ legendariesFound }}</p>
          <p class="text-xs text-gray-400">✨ Legendaries</p>
        </div>
      </div>

      <!-- Target Card -->
      <div class="card-clash py-6 mb-6">
        <p class="text-gray-400 mb-2">You desperately want:</p>
        <div class="text-7xl mb-2">{{ targetCard.emoji }}</div>
        <p class="text-xl text-yellow-400">{{ targetCard.name }}</p>
        <p class="text-sm text-gray-500 italic">"{{ targetCard.quote }}"</p>
        <p class="text-xs text-red-400 mt-2">Obtained: {{ targetCard.owned }}/1</p>
      </div>

      <!-- Chest Selection -->
      <div v-if="!isOpening && !showResults" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div
          v-for="chest in chests"
          :key="chest.id"
          @click="selectChest(chest)"
          class="card-clash py-6 cursor-pointer transition-all hover:scale-105 hover:border-yellow-500"
          :class="{ 'opacity-50': gems < chest.cost }"
        >
          <div class="text-5xl mb-2">{{ chest.emoji }}</div>
          <p class="text-sm text-yellow-400">{{ chest.name }}</p>
          <p class="text-xs text-purple-400">💎 {{ chest.cost }}</p>
          <p class="text-xs text-gray-500">{{ chest.legendaryChance }}% legendary</p>
        </div>
      </div>

      <!-- Opening Animation -->
      <div v-if="isOpening" class="card-clash py-16">
        <div class="text-8xl animate-bounce mb-4">{{ selectedChest?.emoji }}</div>
        <div class="flex justify-center gap-2 mb-4">
          <div v-for="i in 3" :key="i"
               class="w-4 h-4 bg-yellow-400 rounded-full animate-pulse"
               :style="{ animationDelay: i * 0.2 + 's' }"></div>
        </div>
        <p class="text-xl text-yellow-400 animate-pulse">Opening...</p>
      </div>

      <!-- Results -->
      <div v-if="showResults" class="card-clash py-8">
        <h3 class="text-2xl text-yellow-400 mb-6">You got:</h3>

        <div class="flex flex-wrap justify-center gap-6 mb-6">
          <div
            v-for="(card, i) in openedCards"
            :key="i"
            class="text-center transform transition-all"
            :class="{ 'scale-125': card.isLegendary }"
            :style="{ animationDelay: i * 0.15 + 's' }"
          >
            <div
              class="text-5xl mb-1"
              :class="{
                'animate-bounce': card.isLegendary,
                'ring-4 ring-yellow-400 rounded-full p-2': card.isLegendary && card.isTarget
              }"
            >
              {{ card.emoji }}
            </div>
            <p class="text-xs" :class="card.isLegendary ? 'text-yellow-400' : 'text-gray-400'">
              {{ card.name }}
            </p>
          </div>
        </div>

        <p
          class="text-lg mb-4 italic"
          :class="gotTarget ? 'text-green-400' : 'text-red-400'"
        >
          "{{ resultMessage }}"
        </p>

        <div class="flex justify-center gap-4">
          <button @click="closeResults" class="btn-clash">
            🔄 OPEN MORE
          </button>
          <button @click="buyGems" class="btn-clash bg-gradient-to-b from-purple-500 to-purple-700">
            💎 BUY GEMS
          </button>
        </div>
      </div>

      <!-- Shame Wall -->
      <div class="card-clash py-6 mt-6">
        <h3 class="text-xl text-red-400 mb-4">🏆 Wall of Wrong Legendaries 🏆</h3>
        <div class="flex flex-wrap justify-center gap-4">
          <div
            v-for="(legendary, i) in wrongLegendaries"
            :key="i"
            class="text-center"
          >
            <div class="text-4xl">{{ legendary.emoji }}</div>
            <p class="text-xs text-gray-500">x{{ legendary.count }}</p>
          </div>
        </div>
        <p v-if="wrongLegendaries.length === 0" class="text-gray-500 italic">
          No legendaries yet... keep gambling!
        </p>
      </div>
    </div>

    <!-- Gems purchase popup -->
    <transition name="fade">
      <div
        v-if="showGemPurchase"
        class="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
        @click="showGemPurchase = false"
      >
        <div class="card-clash py-8 px-6 max-w-md" @click.stop>
          <h3 class="text-2xl text-yellow-400 mb-4">💎 GEM SHOP 💎</h3>
          <div class="space-y-3">
            <button
              v-for="pack in gemPacks"
              :key="pack.amount"
              @click="purchaseGems(pack)"
              class="w-full card-clash p-4 hover:border-yellow-500 transition-all flex justify-between items-center"
            >
              <span>💎 {{ pack.amount.toLocaleString() }} gems</span>
              <span class="text-green-400">{{ pack.price }}</span>
            </button>
          </div>
          <p class="text-xs text-gray-500 mt-4 italic">* Not real money, it's parody gems</p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const gems = ref(5000)
const chestsOpened = ref(0)
const legendariesFound = ref(0)
const isOpening = ref(false)
const showResults = ref(false)
const selectedChest = ref(null)
const openedCards = ref([])
const gotTarget = ref(false)
const resultMessage = ref('')
const showGemPurchase = ref(false)

const targetCard = reactive({
  emoji: '⚡',
  name: 'Electro Wizard',
  quote: "ELECTRICITY!",
  owned: 0,
})

const wrongLegendaries = ref([])

const chests = [
  { id: 1, name: 'Silver', emoji: '📦', cost: 100, legendaryChance: 0.5, cards: 3 },
  { id: 2, name: 'Golden', emoji: '📦', cost: 250, legendaryChance: 2, cards: 5 },
  { id: 3, name: 'Magical', emoji: '🎁', cost: 500, legendaryChance: 10, cards: 7 },
  { id: 4, name: 'Legendary', emoji: '👑', cost: 2000, legendaryChance: 100, cards: 3 },
]

const legendaryPool = [
  { emoji: '🪵', name: 'The Log' },
  { emoji: '👸', name: 'Princess' },
  { emoji: '🧊', name: 'Ice Wizard' },
  { emoji: '💀', name: 'Graveyard' },
  { emoji: '🏹', name: 'Magic Archer' },
  { emoji: '🌙', name: 'Night Witch' },
  { emoji: '🦇', name: 'Ram Rider' },
  { emoji: '⛏️', name: 'Miner' },
  { emoji: '👻', name: 'Royal Ghost' },
  { emoji: '🎭', name: 'Bandit' },
  // Target card has much lower chance of appearing
]

const commonCards = [
  { emoji: '🏹', name: 'Archers' },
  { emoji: '🗡️', name: 'Knight' },
  { emoji: '💀', name: 'Skeletons' },
  { emoji: '👺', name: 'Goblins' },
  { emoji: '🔥', name: 'Fire Spirit' },
  { emoji: '❄️', name: 'Ice Spirit' },
  { emoji: '🧹', name: 'Witch' },
  { emoji: '🪨', name: 'Giant' },
]

const resultMessages = {
  gotTarget: [
    "WAIT WHAT?! YOU ACTUALLY GOT IT?!",
    "This wasn't supposed to happen...",
    "Error 404: Expected disappointment not found",
  ],
  gotWrongLegendary: [
    "A legendary! ...not that one though.",
    "Close! (Not close at all)",
    "The algorithm has spoken.",
    "Supercell thanks you for your gems.",
  ],
  noLegendary: [
    "Better luck next chest!",
    "The cards you need are in another castle.",
    "Have you tried buying more gems?",
    "RNG is a flat circle.",
  ],
}

const gemPacks = [
  { amount: 500, price: '$0.99 (fake)' },
  { amount: 2500, price: '$4.99 (fake)' },
  { amount: 6500, price: '$9.99 (fake)' },
  { amount: 14000, price: '$19.99 (fake)' },
]

function selectChest(chest) {
  if (gems.value < chest.cost) return

  selectedChest.value = chest
  gems.value -= chest.cost
  chestsOpened.value++
  isOpening.value = true

  setTimeout(() => {
    openChest(chest)
  }, 2000)
}

function openChest(chest) {
  isOpening.value = false
  showResults.value = true
  openedCards.value = []
  gotTarget.value = false

  for (let i = 0; i < chest.cards; i++) {
    const isLegendary = Math.random() * 100 < chest.legendaryChance

    if (isLegendary) {
      legendariesFound.value++

      // 3% chance to actually get target card
      if (Math.random() < 0.03) {
        openedCards.value.push({
          emoji: targetCard.emoji,
          name: targetCard.name,
          isLegendary: true,
          isTarget: true,
        })
        targetCard.owned++
        gotTarget.value = true
      } else {
        const wrong = legendaryPool[Math.floor(Math.random() * legendaryPool.length)]
        openedCards.value.push({
          emoji: wrong.emoji,
          name: wrong.name,
          isLegendary: true,
          isTarget: false,
        })

        // Add to wall of shame
        const existing = wrongLegendaries.value.find(l => l.name === wrong.name)
        if (existing) {
          existing.count++
        } else {
          wrongLegendaries.value.push({ ...wrong, count: 1 })
        }
      }
    } else {
      const common = commonCards[Math.floor(Math.random() * commonCards.length)]
      openedCards.value.push({
        emoji: common.emoji,
        name: common.name,
        isLegendary: false,
        isTarget: false,
      })
    }
  }

  // Set result message
  if (gotTarget.value) {
    resultMessage.value = resultMessages.gotTarget[Math.floor(Math.random() * resultMessages.gotTarget.length)]
  } else if (openedCards.value.some(c => c.isLegendary)) {
    resultMessage.value = resultMessages.gotWrongLegendary[Math.floor(Math.random() * resultMessages.gotWrongLegendary.length)]
  } else {
    resultMessage.value = resultMessages.noLegendary[Math.floor(Math.random() * resultMessages.noLegendary.length)]
  }
}

function closeResults() {
  showResults.value = false
  selectedChest.value = null
}

function buyGems() {
  showGemPurchase.value = true
}

function purchaseGems(pack) {
  gems.value += pack.amount
  showGemPurchase.value = false
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
