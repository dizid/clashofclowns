<template>
  <div class="text-center">
    <h1 class="text-5xl md:text-7xl text-stroke text-yellow-400 mb-2">
      🫂 RG REHABILITATION 🫂
    </h1>
    <p class="text-purple-300 text-xl mb-8">Helping Royal Giant users become people again</p>

    <div class="max-w-2xl mx-auto">
      <!-- Welcome -->
      <div v-if="gameState === 'idle'" class="card-clash py-12">
        <div class="text-8xl mb-4">🛋️</div>
        <h2 class="text-2xl text-yellow-400 mb-4">Welcome, Therapist</h2>
        <p class="text-gray-300 mb-6">
          Today's support group has {{ patients.length }} Royal Giant users seeking help.
          <br/>Guide them towards recovery.
        </p>
        <button @click="startSession" class="btn-clash text-xl">
          🧠 BEGIN SESSION 🧠
        </button>
      </div>

      <!-- Session in Progress -->
      <div v-if="gameState === 'playing'" class="relative">
        <!-- Current Patient -->
        <div class="card-clash py-8 mb-6">
          <div class="flex items-center justify-center gap-4 mb-4">
            <div class="text-7xl">{{ currentPatient.avatar }}</div>
            <div class="text-left">
              <p class="text-xl text-yellow-400">{{ currentPatient.name }}</p>
              <p class="text-sm text-gray-400">RG User for {{ currentPatient.yearsAddicted }} years</p>
              <p class="text-xs text-red-400">{{ currentPatient.trophies }} trophies (all from RG)</p>
            </div>
          </div>

          <div class="bg-gray-800/50 rounded-xl p-4 mb-4">
            <p class="text-gray-400 text-sm mb-2">*takes a deep breath*</p>
            <p class="text-xl text-white italic">"{{ currentPatient.confession }}"</p>
          </div>

          <!-- Recovery Progress -->
          <div class="mb-4">
            <p class="text-sm text-gray-400 mb-1">Recovery Progress</p>
            <div class="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
              <div
                class="h-full transition-all duration-500"
                :class="currentPatient.recovery > 50 ? 'bg-green-500' : 'bg-red-500'"
                :style="{ width: currentPatient.recovery + '%' }"
              ></div>
            </div>
          </div>
        </div>

        <!-- Response Options -->
        <p class="text-gray-400 mb-4">Choose your therapeutic response:</p>
        <div class="grid gap-3">
          <button
            v-for="(response, index) in currentResponses"
            :key="index"
            @click="selectResponse(response)"
            class="card-clash p-4 text-left hover:border-yellow-500
                   transition-all hover:scale-102 cursor-pointer"
          >
            <div class="flex items-start gap-3">
              <span class="text-2xl">{{ response.emoji }}</span>
              <div>
                <p class="text-white">{{ response.text }}</p>
                <p class="text-xs text-gray-500 mt-1">{{ response.hint }}</p>
              </div>
            </div>
          </button>
        </div>

        <!-- Stats -->
        <div class="mt-6 flex justify-around text-center">
          <div>
            <p class="text-3xl text-green-400">{{ recoveredCount }}</p>
            <p class="text-xs text-gray-400">Recovered</p>
          </div>
          <div>
            <p class="text-3xl text-red-400">{{ relapsedCount }}</p>
            <p class="text-xs text-gray-400">Relapsed</p>
          </div>
          <div>
            <p class="text-3xl text-yellow-400">{{ patientIndex + 1 }}/{{ patients.length }}</p>
            <p class="text-xs text-gray-400">Patients</p>
          </div>
        </div>
      </div>

      <!-- Response Result -->
      <transition name="result">
        <div
          v-if="showResult"
          class="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          @click="continueSession"
        >
          <div class="card-clash py-8 px-6 max-w-md text-center">
            <div class="text-7xl mb-4">{{ resultEmoji }}</div>
            <h3 class="text-2xl mb-4" :class="resultPositive ? 'text-green-400' : 'text-red-400'">
              {{ resultTitle }}
            </h3>
            <p class="text-gray-300 mb-4">{{ resultMessage }}</p>
            <p class="text-sm text-gray-500">Click to continue...</p>
          </div>
        </div>
      </transition>

      <!-- Session Complete -->
      <div v-if="gameState === 'ended'" class="card-clash py-12">
        <div class="text-8xl mb-4">{{ finalEmoji }}</div>
        <h2 class="text-4xl text-stroke mb-4" :class="recoveredCount > relapsedCount ? 'text-green-400' : 'text-red-400'">
          SESSION COMPLETE
        </h2>

        <div class="flex justify-around mb-6">
          <div class="text-center">
            <p class="text-5xl text-green-400">{{ recoveredCount }}</p>
            <p class="text-gray-400">Recovered</p>
          </div>
          <div class="text-center">
            <p class="text-5xl text-red-400">{{ relapsedCount }}</p>
            <p class="text-gray-400">Relapsed</p>
          </div>
        </div>

        <p class="text-lg text-gray-400 italic mb-6">{{ finalMessage }}</p>

        <!-- Hall of Recovery -->
        <div v-if="recoveredPatients.length > 0" class="mb-6">
          <p class="text-yellow-400 mb-2">🌟 Success Stories 🌟</p>
          <div class="flex justify-center gap-2">
            <div
              v-for="patient in recoveredPatients"
              :key="patient.name"
              class="text-3xl"
              :title="patient.name + ' is now clean!'"
            >
              {{ patient.avatar }}
            </div>
          </div>
        </div>

        <button @click="resetSession" class="btn-clash">
          🔄 NEW SESSION
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const gameState = ref('idle')
const patientIndex = ref(0)
const recoveredCount = ref(0)
const relapsedCount = ref(0)
const recoveredPatients = ref([])

const showResult = ref(false)
const resultEmoji = ref('')
const resultTitle = ref('')
const resultMessage = ref('')
const resultPositive = ref(false)

const patientTemplates = [
  {
    name: 'xXRG_SlayerXx',
    avatar: '👹',
    yearsAddicted: 4,
    trophies: 6200,
    confession: "I place him at the bridge and just... watch. It brings me joy.",
    recovery: 20,
  },
  {
    name: 'ILoveRG',
    avatar: '🤴',
    yearsAddicted: 3,
    trophies: 5800,
    confession: "I used to play Hog cycle... but one day I discovered Royal Giant and I never looked back.",
    recovery: 35,
  },
  {
    name: 'RG_Therapy_Needed',
    avatar: '😈',
    yearsAddicted: 5,
    trophies: 7000,
    confession: "My opponents' hate messages fuel me. I screenshot them all.",
    recovery: 10,
  },
  {
    name: 'Former_Pro',
    avatar: '🎮',
    yearsAddicted: 2,
    trophies: 6500,
    confession: "I tell myself it's a 'skill card' but deep down... I know.",
    recovery: 45,
  },
  {
    name: 'RG_and_Proud',
    avatar: '💪',
    yearsAddicted: 6,
    trophies: 5500,
    confession: "I combo him with Furnace. Yes, I'm that person.",
    recovery: 5,
  },
]

const patients = ref([])
const currentPatient = computed(() => patients.value[patientIndex.value] || patientTemplates[0])

const responses = {
  supportive: [
    { emoji: '🤗', text: "It's okay, admitting you have a problem is the first step.", hint: 'Supportive', effect: 25 },
    { emoji: '💪', text: "You have the strength to try other cards. I believe in you.", hint: 'Encouraging', effect: 20 },
    { emoji: '🌟', text: "Many players have recovered. You can too.", hint: 'Hopeful', effect: 15 },
  ],
  tough: [
    { emoji: '😤', text: "Royal Giant users don't deserve rights. You know this.", hint: 'Tough love', effect: -10 },
    { emoji: '🚫', text: "Have you considered just... deleting the app?", hint: 'Nuclear option', effect: 5 },
    { emoji: '👀', text: "Show me on the doll where the RG touched your opponent's tower.", hint: 'Confrontational', effect: 10 },
  ],
  chaotic: [
    { emoji: '🔥', text: "Have you tried pairing him with Elite Barbarians?", hint: 'Enable chaos', effect: -50 },
    { emoji: '😈', text: "What if you... added Rage?", hint: 'Maximum evil', effect: -40 },
    { emoji: '💀', text: "Your opponents' suffering is valid entertainment.", hint: 'Embrace darkness', effect: -30 },
  ],
}

const currentResponses = computed(() => {
  return [
    responses.supportive[Math.floor(Math.random() * responses.supportive.length)],
    responses.tough[Math.floor(Math.random() * responses.tough.length)],
    responses.chaotic[Math.floor(Math.random() * responses.chaotic.length)],
  ].sort(() => Math.random() - 0.5)
})

const finalEmoji = computed(() => {
  if (recoveredCount.value >= 4) return '🏆'
  if (recoveredCount.value > relapsedCount.value) return '🎉'
  return '😔'
})

const finalMessage = computed(() => {
  if (recoveredCount.value >= 4) return "You're a miracle worker! The Clash community thanks you."
  if (recoveredCount.value > relapsedCount.value) return "Some progress was made. The ladder is slightly less toxic."
  if (recoveredCount.value === relapsedCount.value) return "Break even. Some days are like that in therapy."
  return "More relapses than recoveries... but we don't give up on anyone."
})

function startSession() {
  patients.value = [...patientTemplates].sort(() => Math.random() - 0.5)
  patientIndex.value = 0
  recoveredCount.value = 0
  relapsedCount.value = 0
  recoveredPatients.value = []
  gameState.value = 'playing'
}

function selectResponse(response) {
  const patient = patients.value[patientIndex.value]
  patient.recovery += response.effect

  if (patient.recovery >= 70) {
    // Recovery!
    resultEmoji.value = '🌟'
    resultTitle.value = 'BREAKTHROUGH!'
    resultMessage.value = `${patient.name} sheds a single tear. "I'm... going to try Hog cycle. Thank you."`
    resultPositive.value = true
    recoveredCount.value++
    recoveredPatients.value.push(patient)
  } else if (patient.recovery <= 0) {
    // Relapse!
    resultEmoji.value = '👹'
    resultTitle.value = 'RELAPSE!'
    resultMessage.value = `${patient.name} pulls out their phone. "Actually I just remembered I have a match. Time to RG at bridge."`
    resultPositive.value = false
    relapsedCount.value++
  } else {
    // Continue
    resultEmoji.value = response.effect > 0 ? '📈' : '📉'
    resultTitle.value = response.effect > 0 ? 'Progress!' : 'Setback...'
    resultMessage.value = response.effect > 0
      ? "They're listening... keep going."
      : "They seem more defensive now..."
    resultPositive.value = response.effect > 0

    showResult.value = true
    return
  }

  showResult.value = true
}

function continueSession() {
  showResult.value = false

  const patient = patients.value[patientIndex.value]
  if (patient.recovery >= 70 || patient.recovery <= 0) {
    // Move to next patient
    if (patientIndex.value < patients.value.length - 1) {
      patientIndex.value++
    } else {
      gameState.value = 'ended'
    }
  }
}

function resetSession() {
  gameState.value = 'idle'
}
</script>

<style scoped>
.result-enter-active {
  animation: fadeIn 0.3s ease-out;
}

.result-leave-active {
  animation: fadeOut 0.2s ease-in;
}

@keyframes fadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

@keyframes fadeOut {
  0% { opacity: 1; }
  100% { opacity: 0; }
}

.hover\:scale-102:hover {
  transform: scale(1.02);
}
</style>
