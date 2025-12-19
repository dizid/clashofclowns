<template>
  <div class="text-center">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      💬 CLAN CHAT 💬
    </h1>
    <p class="text-purple-300 text-xl mb-8">Navigate the politics of a mid-ladder clan</p>

    <div class="max-w-2xl mx-auto">
      <!-- Clan Info -->
      <div class="card-clash py-4 mb-6">
        <div class="flex items-center justify-center gap-4">
          <span class="text-4xl">🛡️</span>
          <div>
            <p class="text-xl text-yellow-400">{{ clanName }}</p>
            <p class="text-xs text-gray-400">{{ clanMembers }}/50 members | War Wins: 3</p>
          </div>
        </div>
        <div class="flex justify-around mt-4 text-center">
          <div>
            <p class="text-xl text-green-400">{{ happiness }}</p>
            <p class="text-xs text-gray-400">👑 Approval</p>
          </div>
          <div>
            <p class="text-xl text-red-400">{{ drama }}</p>
            <p class="text-xs text-gray-400">🔥 Drama</p>
          </div>
          <div>
            <p class="text-xl text-yellow-400">{{ decisions }}</p>
            <p class="text-xs text-gray-400">📋 Decisions</p>
          </div>
        </div>
      </div>

      <!-- Chat Window -->
      <div class="card-clash mb-6 overflow-hidden">
        <div class="bg-gray-800/50 p-2 border-b border-purple-700">
          <p class="text-sm text-gray-400">Clan Chat</p>
        </div>

        <div class="h-64 overflow-y-auto p-4 space-y-3" ref="chatContainer">
          <div
            v-for="(msg, i) in chatMessages"
            :key="i"
            class="flex gap-3"
            :class="{ 'justify-end': msg.isYou }"
          >
            <div
              class="max-w-[80%] rounded-lg p-3"
              :class="msg.isYou ? 'bg-blue-600' : msg.isSystem ? 'bg-gray-700 text-center w-full' : 'bg-purple-800'"
            >
              <p v-if="!msg.isSystem && !msg.isYou" class="text-xs text-yellow-400 mb-1">
                {{ msg.rank }} {{ msg.sender }}
              </p>
              <p class="text-sm">{{ msg.text }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Current Issue -->
      <div v-if="currentIssue && !gameEnded" class="card-clash py-6 mb-6">
        <p class="text-gray-400 mb-2">{{ currentIssue.context }}</p>
        <div class="flex items-center gap-3 justify-center mb-4">
          <span class="text-4xl">{{ currentIssue.avatar }}</span>
          <div class="text-left">
            <p class="text-yellow-400">{{ currentIssue.rank }} {{ currentIssue.sender }}</p>
            <p class="text-sm text-gray-400">{{ currentIssue.trophies }} trophies</p>
          </div>
        </div>
        <p class="text-xl text-white mb-4">"{{ currentIssue.message }}"</p>

        <div class="grid gap-3">
          <button
            v-for="(response, i) in currentIssue.responses"
            :key="i"
            @click="handleResponse(response)"
            class="card-clash p-4 text-left hover:border-yellow-500 transition-all"
          >
            <p class="text-white">{{ response.text }}</p>
            <p class="text-xs text-gray-500 mt-1">{{ response.hint }}</p>
          </button>
        </div>
      </div>

      <!-- Game End -->
      <div v-if="gameEnded" class="card-clash py-12">
        <div class="text-8xl mb-4">{{ endEmoji }}</div>
        <h2 class="text-3xl text-stroke mb-4" :class="endSuccess ? 'text-green-400' : 'text-red-400'">
          {{ endTitle }}
        </h2>
        <p class="text-lg text-gray-400 mb-6">{{ endMessage }}</p>
        <button @click="resetGame" class="btn-clash">
          🔄 NEW CLAN
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

const clanName = ref('xXx_DARK_LEGENDS_xXx')
const clanMembers = ref(47)
const happiness = ref(70)
const drama = ref(20)
const decisions = ref(0)
const gameEnded = ref(false)
const endSuccess = ref(false)
const endTitle = ref('')
const endMessage = ref('')
const endEmoji = ref('')
const chatContainer = ref(null)

const chatMessages = ref([
  { sender: 'System', isSystem: true, text: '🛡️ Welcome to the clan!' },
  { sender: 'DarkLord99', rank: '👑', text: 'yo everyone', isYou: false },
  { sender: 'NoobSlayer', rank: '⚔️', text: 'gg on war yesterday', isYou: false },
])

const currentIssue = ref(null)
let issueIndex = 0

const issues = [
  {
    context: 'A member wants donations...',
    sender: 'F2P_Andy',
    rank: '🏅',
    avatar: '😤',
    trophies: '4,200',
    message: 'CAN SOMEONE DONATE ME A MEGA KNIGHT??? I\'VE BEEN ASKING FOR 3 DAYS',
    responses: [
      { text: 'Sorry, nobody has extras right now', hint: 'Diplomatic', happiness: 5, drama: 0 },
      { text: 'Maybe try requesting something people actually have?', hint: 'Practical but sassy', happiness: -10, drama: 10 },
      { text: '@everyone DONATE TO THIS MAN', hint: 'Leadership', happiness: 15, drama: -5 },
      { text: 'Have you tried buying the Pass?', hint: 'Chaos', happiness: -20, drama: 30 },
    ],
  },
  {
    context: 'War attack drama...',
    sender: 'XxReaperxX',
    rank: '⚔️',
    avatar: '😡',
    trophies: '5,800',
    message: 'WHO THE F*** USED ALL THEIR ATTACKS WITH A LEVEL 9 DECK?! WE LOST BY 3 STARS',
    responses: [
      { text: "Let's focus on next war", hint: 'De-escalate', happiness: 10, drama: -10 },
      { text: "Check the war log and call them out", hint: 'Justice', happiness: -5, drama: 25 },
      { text: "It was probably a kid, chill", hint: 'Defend', happiness: 0, drama: 5 },
      { text: "Maybe if YOU got 3 stars we wouldn't have this problem", hint: 'Deflect', happiness: -15, drama: 40 },
    ],
  },
  {
    context: 'A co-leader makes a request...',
    sender: 'OG_Leader_2019',
    rank: '👑',
    avatar: '🤴',
    trophies: '6,500',
    message: 'I think we should kick anyone below 5000 trophies. Thoughts?',
    responses: [
      { text: 'That would kick 15 members including active war players', hint: 'Logical', happiness: 5, drama: 10 },
      { text: 'Good idea, clan needs to be competitive', hint: 'Agree', happiness: -10, drama: 15 },
      { text: 'Let\'s vote on it', hint: 'Democratic', happiness: 15, drama: 5 },
      { text: 'Ok but you\'re at 5100...', hint: 'Call out', happiness: -25, drama: 50 },
    ],
  },
  {
    context: 'Someone is leaving...',
    sender: 'DepressedGamer',
    rank: '🏅',
    avatar: '😢',
    trophies: '4,800',
    message: 'This clan is dead. Nobody talks. I\'m out.',
    responses: [
      { text: 'Sorry to see you go, good luck!', hint: 'Graceful', happiness: 0, drama: 0 },
      { text: 'We literally just talked yesterday??', hint: 'Confused', happiness: 5, drama: 10 },
      { text: 'BYE', hint: 'Cold', happiness: -10, drama: 5 },
      { text: 'No wait! What can we do better?', hint: 'Desperate', happiness: 10, drama: -5 },
    ],
  },
  {
    context: 'Promotion request incoming...',
    sender: 'NewGuy_2024',
    rank: '🆕',
    avatar: '🙏',
    trophies: '5,200',
    message: 'Hey can I get elder? I\'ve been here for 2 days and donated like 50 cards',
    responses: [
      { text: 'We usually wait a few weeks to see activity', hint: 'Policy', happiness: 5, drama: 0 },
      { text: 'No', hint: 'Direct', happiness: -5, drama: 5 },
      { text: '*promotes to elder*', hint: 'Sure why not', happiness: 10, drama: 15 },
      { text: 'Elder machine broke', hint: 'Meme', happiness: 15, drama: 0 },
    ],
  },
]

function startGame() {
  nextIssue()
}

function nextIssue() {
  if (issueIndex >= issues.length) {
    endGame()
    return
  }

  currentIssue.value = issues[issueIndex]
  addMessage(currentIssue.value.sender, currentIssue.value.rank, currentIssue.value.message)
  issueIndex++
}

function handleResponse(response) {
  decisions.value++
  happiness.value = Math.max(0, Math.min(100, happiness.value + response.happiness))
  drama.value = Math.max(0, Math.min(100, drama.value + response.drama))

  addMessage('You', '👤', response.text, true)

  // Random clan reactions
  setTimeout(() => {
    const reactions = [
      { sender: 'RandomMember', rank: '🏅', text: getReaction(response) },
    ]
    if (Math.random() > 0.5) {
      reactions.push({ sender: 'AnotherGuy', rank: '⚔️', text: getReaction(response) })
    }
    reactions.forEach((r, i) => {
      setTimeout(() => addMessage(r.sender, r.rank, r.text), i * 500)
    })

    setTimeout(nextIssue, 1500)
  }, 800)

  // Check for game over conditions
  if (drama.value >= 100) {
    setTimeout(() => {
      endSuccess.value = false
      endTitle.value = 'CLAN IMPLODED'
      endMessage.value = 'Drama reached critical mass. Half the clan left.'
      endEmoji.value = '💥'
      gameEnded.value = true
    }, 1000)
    return
  }

  if (happiness.value <= 0) {
    setTimeout(() => {
      endSuccess.value = false
      endTitle.value = 'MUTINY!'
      endMessage.value = 'The clan voted to demote you. Awkward.'
      endEmoji.value = '📉'
      gameEnded.value = true
    }, 1000)
    return
  }
}

function getReaction(response) {
  const positive = ['true', 'facts', 'W leader', '👍', 'based', 'real']
  const negative = ['bruh', 'L', '💀', 'yikes', 'nah', 'ratio']
  const neutral = ['ok', 'lol', 'k', '...', 'fair']

  if (response.happiness > 0) return positive[Math.floor(Math.random() * positive.length)]
  if (response.happiness < 0) return negative[Math.floor(Math.random() * negative.length)]
  return neutral[Math.floor(Math.random() * neutral.length)]
}

function addMessage(sender, rank, text, isYou = false) {
  chatMessages.value.push({ sender, rank, text, isYou })
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

function endGame() {
  if (happiness.value >= 70 && drama.value < 50) {
    endSuccess.value = true
    endTitle.value = 'LEGENDARY LEADER'
    endMessage.value = 'The clan loves you. War participation up 200%.'
    endEmoji.value = '👑'
  } else if (happiness.value >= 50) {
    endSuccess.value = true
    endTitle.value = 'DECENT JOB'
    endMessage.value = 'You kept the peace. Mostly.'
    endEmoji.value = '🤷'
  } else {
    endSuccess.value = false
    endTitle.value = 'COULD BE WORSE'
    endMessage.value = 'Some drama, some departures. Average Tuesday.'
    endEmoji.value = '😐'
  }
  gameEnded.value = true
}

function resetGame() {
  happiness.value = 70
  drama.value = 20
  decisions.value = 0
  issueIndex = 0
  gameEnded.value = false
  chatMessages.value = [
    { sender: 'System', isSystem: true, text: '🛡️ Welcome to the clan!' },
    { sender: 'DarkLord99', rank: '👑', text: 'yo everyone', isYou: false },
  ]
  nextIssue()
}

// Start automatically
startGame()
</script>
