<script setup lang="ts">
import { ref } from 'vue'
import { SoundEngine } from './audio/soundEngine'
import { useAudioUnlock } from './audio/useSound'
import { createUpdateState, type UpdateState } from './pwa/updateState'
import { createHighScores } from './storage/useHighScores'
import GameOverScreen from './ui/screens/GameOverScreen.vue'
import GameScreen from './ui/screens/GameScreen.vue'
import HomeScreen from './ui/screens/HomeScreen.vue'

const props = withDefaults(defineProps<{ updates?: UpdateState }>(), { updates: () => createUpdateState() })
const { updateReady, applyUpdate } = props.updates

const sound = new SoundEngine()
useAudioUnlock(sound)
const highScores = createHighScores()

const screen = ref<'home' | 'game' | 'over'>('home')
const gamesStarted = ref(0)
const finalScore = ref(0)
const finalRank = ref('')

function play(): void {
  gamesStarted.value += 1
  screen.value = 'game'
}

function finish(score: number, rank: string): void {
  finalScore.value = score
  finalRank.value = rank
  screen.value = 'over'
}
</script>

<template>
  <HomeScreen
    v-if="screen === 'home'"
    :high-scores="highScores"
    :update-ready="updateReady"
    @play="play"
    @reload="applyUpdate"
  />
  <GameScreen
    v-else-if="screen === 'game'"
    :key="gamesStarted"
    :player="sound"
    :best="highScores.best.value"
    @over="finish"
    @quit="screen = 'home'"
  />
  <GameOverScreen
    v-else
    :score="finalScore"
    :rank="finalRank"
    :high-scores="highScores"
    @replay="play"
    @home="screen = 'home'"
  />
</template>
