<template>
    <Application ref="gameWrapperRef" layout="landscape" themes="dark" type="game">
        <Dashboard :inert="gameScreen !== 'game' || showInput">
            <template #start>
                Captured: <b>{{ score?.player ?? 0 }}%</b>
            </template>

            <template #center>
                <DashboardTurn :current-turn="state?.currentTurn ?? 'player'" />
            </template>

            <template #end>
                <DashboardTimer label="Time left" :time="state?.time ?? turnDuration" />
            </template>

            <template v-if="gameScreen === 'game'" #absolute>
                <span>AI captured: <b>{{ score?.ai ?? 0 }}%</b></span>
            </template>
        </Dashboard>

        <GameBoard
            ref="gameBoardRef"
            :game-name="gameName"
            :screen-active="gameScreen === 'game'"
            :storage-key="storageKey"
            @navigate="setGameScreen"
        />

        <Screen
            v-if="gameScreen !== 'game'"
            :button-back-to-game="gameScreen === 'menu' && hasStartedGame"
            :button-high-scores="gameScreen === 'menu'"
            :button-how-to-play="gameScreen === 'menu'"
            :button-play-game="gameScreen === 'menu' && !hasStartedGame"
            :game-name="gameName"
            @back-to-game="backToGame($event.detail === 0)"
            @play-game="playGame($event.detail === 0)"
            @show-high-scores="setGameScreen('highScores')"
            @show-how-to-play="setGameScreen('howToPlay')"
        >
            <template #illustrations>
                <ScreenIllustrations
                    :mint="{ url: mint, top: 28, left: 12, width: 250, height: 272 }"
                    :rose="{ url: rose, bottom: 4, left: 220, width: 230, height: 280 }"
                    :navy="{ url: navy, top: 192, right: 50, width: 225, height: 300 }"
                />
            </template>

            <ScreenHighScores
                v-if="gameScreen === 'highScores'"
                :storage-key="storageKey"
                @close="setGameScreen('menu')"
            />

            <ScreenHowToPlay v-if="gameScreen === 'howToPlay'" @close="setGameScreen('menu')" />
        </Screen>
    </Application>

    <Copyright :inert="showInput" />
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Application, Copyright, Dashboard, DashboardTimer, DashboardTurn, Screen, ScreenHighScores, ScreenIllustrations, useKeyboardShortcuts, useStorageKeys } from 'vue-design-system'

import GameBoard from '@/components/GameBoard.vue'
import ScreenHowToPlay from '@/components/ScreenHowToPlay.vue'

import { turnDuration } from '@/composables/useGame'

import mint from '@/assets/screen-mint.png'
import navy from '@/assets/screen-navy.png'
import rose from '@/assets/screen-rose.png'

import type { GameScreen } from '@/types/7Colors'

const gameName = '7 colors'
const { storageKey } = useStorageKeys(gameName)

const gameBoardRef = ref<InstanceType<typeof GameBoard> | null>(null)
const gameWrapperRef = ref<InstanceType<typeof Application> | null>(null)
const gameScreen = ref<GameScreen>('menu')
const score = computed(() => gameBoardRef.value?.score)
const state = computed(() => gameBoardRef.value?.state)
const hasStartedGame = computed(() => gameBoardRef.value?.hasStartedGame ?? false)
const showInput = computed(() => gameBoardRef.value?.showInput ?? false)

const setGameScreen = (nextGameScreen: GameScreen) => {
    gameScreen.value = nextGameScreen
}

const playGame = async (focusBoard = false) => {
    await nextTick()

    setGameScreen('game')
    gameBoardRef.value?.startGame(focusBoard)
}

const backToGame = (focusBoard = false) => {
    if (!hasStartedGame.value) return

    setGameScreen('game')
    gameBoardRef.value?.resumeGame(focusBoard)
}

useKeyboardShortcuts({
    gameScreen,
    hasStartedGame,
    onMenu: () => setGameScreen('menu'),
    onPause: () => gameBoardRef.value?.togglePause(),
    onRestart: () => playGame(true),
    showInput: () => gameBoardRef.value?.isEnding ?? false
})

watch(gameScreen, async nextGameScreen => {
    if (nextGameScreen === 'game') return

    await nextTick()
    gameWrapperRef.value?.applicationRef?.querySelector<HTMLButtonElement>('.az-screen button')?.focus()
})
</script>