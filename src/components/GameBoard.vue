<template>
    <Board
        ref="gameBoardRef"
        :aria-label="screenActive ? `${gameName} board` : undefined"
        :background="'solid'"
        :cols="cols"
        grid
        :role="screenActive ? 'group' : undefined"
        :rows="rows"
        :style="{
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`
        }"
        :tabindex="tilesInert ? undefined : -1"
        :tile-size="tileSize"
        variant="light"
        @focusin="updateFocusedTile"
        @keydown="handleTileNavigation"
    >
        <TileBox
            v-for="(color, index) in cells"
            :key="index"
            class="az-tile"
            :aria-disabled="!canChooseColor(color)"
            :aria-label="`${color}, row ${Math.floor(index / cols) + 1}, column ${index % cols + 1}`"
            :inert="tilesInert"
            role="button"
            :tab-index="!tilesInert && focusedTileIndex === index ? 0 : -1"
            :tile-size="tileSize"
            :variant="color"
            @click="handleTileClick(index)"
            @keydown.enter.space.prevent="activateTile($event, index)"
        />

        <Announcer :text="gameAnnouncement" />

        <OverlayText v-if="overlayText" :text="overlayText" />

        <OverlayInput
            v-if="showInput"
            heading="What's your name?"
            placeholder="Type your name and hit enter"
            @close="closeInput"
            @submit="submitScore"
        />
    </Board>
</template>

<script lang="ts" setup>
import { computed, toRef, useTemplateRef, watch } from 'vue'
import { Announcer, Board, OverlayInput, OverlayText, TileBox, useFocus, useGameEnd, useScores } from 'vue-design-system'

import { useAnnouncements } from '@/composables/useAnnouncements'
import { useGame } from '@/composables/useGame'

const props = defineProps<{
    gameName: string
    screenActive: boolean
    storageKey: string
}>()

const emit = defineEmits<{
    (event: 'navigate', screen: 'menu' | 'highScores'): void
}>()

const gameBoardRef = useTemplateRef<InstanceType<typeof Board>>('gameBoardRef')
const game = useGame()
const { canChooseColor, cells, cols, handleTileClick, hasStartedGame, result, rows, score, state } = game
const { addScore, isHighScore } = useScores(props.storageKey)
const { beginGameEnd, closeInput, isEnding, resetGameEnd, scoreSaved, showInput, showResultOverlay } = useGameEnd(screen => {
    game.resetGame()
    emit('navigate', screen)
})
const { gameAnnouncement } = useAnnouncements(game, showInput, showResultOverlay)
const tilesInert = computed(() => !props.screenActive || game.tilesInert.value)
const {
    focusActiveElement: focusActiveTile,
    focusedIndex: focusedTileIndex,
    handleNavigation: handleTileNavigation,
    updateFocusedElement: updateFocusedTile
} = useFocus({
    cols: toRef(() => cols),
    elementClass: 'az-tile-box',
    elementsInert: tilesInert,
    gameBoardRef: toRef(() => gameBoardRef.value?.$el ?? null)
})

const tileSize = 48
let focusOnStart: 'board' | 'tile' | null = null

const overlayText = computed(() => {
    if (!props.screenActive) return ''
    if (!showResultOverlay.value) return state.paused ? 'PAUSED' : ''
    if (result.value === 'player') return `Score: ${state.playerTiles}`
    return result.value === 'ai' ? 'YOU LOST' : 'DRAW'
})

watch(result, winner => {
    if (winner) beginGameEnd(winner === 'player' && isHighScore(state.playerTiles))
})

const submitScore = (name: string) => {
    if (!showInput.value) return

    addScore({ name, score: state.playerTiles })
    scoreSaved()
}

const activateTile = (event: KeyboardEvent, index: number) => {
    if (!event.repeat) handleTileClick(index)
}

const startGame = (focusBoard = false) => {
    resetGameEnd()
    focusedTileIndex.value = 0
    focusOnStart = focusBoard ? 'tile' : 'board'
    game.startGame()
}

const resumeGame = (focusBoard = false) => {
    focusOnStart = focusBoard ? 'tile' : 'board'
    game.resumeGame()
}

const togglePause = () => {
    focusOnStart = 'tile'
    game.togglePause()
}

watch(tilesInert, inert => {
    if (inert && document.activeElement?.matches('.az-tile-box:focus-visible')) focusOnStart = 'tile'
}, { flush: 'sync' })

watch(tilesInert, inert => {
    if (inert) return

    if (focusOnStart === 'tile') focusActiveTile()
    else if (focusOnStart === 'board') gameBoardRef.value?.$el.focus({ preventScroll: true })

    focusOnStart = null
}, { flush: 'post' })

watch(() => props.screenActive, active => {
    if (!active) game.pauseGame()
})

defineExpose({
    hasStartedGame,
    isEnding,
    resumeGame,
    score,
    showInput,
    startGame,
    state,
    togglePause
})
</script>

<style lang="scss" scoped>
.az-tile {
    cursor: pointer;

    &[aria-disabled='true'] {
        cursor: not-allowed;
    }
}
</style>