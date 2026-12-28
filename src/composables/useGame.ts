import { computed, onUnmounted, reactive, readonly, ref } from 'vue'
import { useDelay, useTimer } from 'vue-design-system'

import { useAI } from '@/composables/useAI'
import { useMap } from '@/composables/useMap'

import type { Color, GameEvent, GameResult, GameState, Turn } from '@/types/7Colors'

export const turnDuration = 30

export const useGame = () => {
    const { getBestColor } = useAI()
    const { cells, cols, colors, expandRegion, floodFill, getNeighbors, getRegion, initMap, rows } = useMap()
    const delay = useDelay()
    const timer = useTimer(() => updateTimer())

    const total = cols * rows
    const aiIndex = total - 1
    const state = reactive<GameState>({
        aiTiles: 0,
        currentTurn: 'player',
        paused: false,
        playerTiles: 0,
        time: turnDuration
    })
    const hasStartedGame = ref(false)
    const starting = ref(false)
    const result = ref<GameResult | null>(null)
    const lastEvent = ref<GameEvent | null>(null)

    const tilesInert = computed(() => !hasStartedGame.value || starting.value || state.paused || state.currentTurn === 'ai')
    const score = computed(() => ({
        player: Math.floor(state.playerTiles * 100 / total),
        ai: Math.floor(state.aiTiles * 100 / total)
    }))

    const canChooseColor = (color: Color) => !tilesInert.value && color !== cells.value[0] && color !== cells.value[aiIndex]

    const stopAll = () => {
        delay.clearScheduledAction()
        timer.resetTimer()
    }

    const resetGame = () => {
        stopAll()
        result.value = null
        hasStartedGame.value = false
        starting.value = false
        initMap()
        state.aiTiles = 0
        state.playerTiles = 0
        state.currentTurn = 'player'
        state.time = turnDuration
        state.paused = false
        lastEvent.value = null
    }

    const startGame = () => {
        resetGame()
        hasStartedGame.value = true
        starting.value = true
        delay.schedule(() => {
            starting.value = false
            timer.startTimer()
        }, 1000)
    }

    const pauseGame = () => {
        if (!hasStartedGame.value || state.paused) return

        if (timer.isRunning()) updateTimer(timer.pauseTimer())
        state.paused = true
        delay.pauseScheduledAction()
    }

    const resumeGame = () => {
        if (!hasStartedGame.value || !state.paused) return

        state.paused = false
        lastEvent.value = { type: 'resume' }
        delay.resumeScheduledAction()
        if (!tilesInert.value) timer.startTimer()
    }

    const togglePause = () => {
        if (state.paused) resumeGame()
        else pauseGame()
    }

    const canExpand = (region: Set<number>, forbidden: Color) => {
        for (const index of region) {
            if (getNeighbors(index).some(next => !region.has(next) && cells.value[next] !== forbidden)) return true
        }

        return false
    }

    const getGameResult = (player: Set<number>, ai: Set<number>): GameResult | null => {
        if (player.size * 2 >= total) return 'player'
        if (ai.size * 2 >= total) return 'ai'
        if (canExpand(player, cells.value[aiIndex]) || canExpand(ai, cells.value[0])) return null
        if (player.size === ai.size) return 'draw'

        return player.size > ai.size ? 'player' : 'ai'
    }

    const applyMove = (turn: Turn, color: Color) => {
        floodFill(turn === 'player' ? 0 : aiIndex, color)
        const player = getRegion(0)
        const ai = getRegion(aiIndex)

        if (turn === 'player') state.playerTiles = player.size
        else state.aiTiles = ai.size

        lastEvent.value = { type: 'move', turn, color }
        result.value = getGameResult(player, ai)

        if (!result.value) return false

        stopAll()
        hasStartedGame.value = false

        return true
    }

    const aiMove = () => {
        const color = getBestColor(getRegion(aiIndex), cells.value, getNeighbors, cells.value[0], expandRegion)
            ?? colors.find(item => item !== cells.value[aiIndex] && item !== cells.value[0])

        if (!color || applyMove('ai', color)) return

        state.currentTurn = 'player'
        timer.startTimer()
    }

    const startAiTurn = () => {
        timer.resetTimer()
        state.time = turnDuration
        state.currentTurn = 'ai'
        delay.schedule(aiMove, 1000)
    }

    const updateTimer = (elapsedMs = timer.readElapsedMs()) => {
        state.time = Math.max(0, Math.ceil((turnDuration * 1000 - elapsedMs) / 1000))
        if (state.time > 0) return

        lastEvent.value = { type: 'timeout' }
        startAiTurn()
    }

    const handleTileClick = (index: number) => {
        if (tilesInert.value) return

        updateTimer()
        const color = cells.value[index]
        if (!color || !canChooseColor(color) || applyMove('player', color)) return

        startAiTurn()
    }

    initMap()
    onUnmounted(stopAll)

    return {
        canChooseColor,
        cells: readonly(cells),
        cols,
        handleTileClick,
        hasStartedGame: readonly(hasStartedGame),
        lastEvent: readonly(lastEvent),
        pauseGame,
        resetGame,
        result: readonly(result),
        resumeGame,
        rows,
        score,
        startGame,
        state: readonly(state),
        tilesInert,
        togglePause
    }
}