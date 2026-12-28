import { computed, type Ref } from 'vue'

import type { useGame } from '@/composables/useGame'

const formatTiles = (count: number) => `${count} ${count === 1 ? 'tile' : 'tiles'}`

export const useAnnouncements = (game: ReturnType<typeof useGame>, showInput: Ref<boolean>, showResultOverlay: Ref<boolean>) => {
    const gameAnnouncement = computed(() => {
        const { lastEvent, result, state } = game
        const score = `You control ${formatTiles(state.playerTiles)}. AI controls ${formatTiles(state.aiTiles)}.`

        if (result.value) {
            if (!showInput.value && !showResultOverlay.value) return ''

            const outcome = { player: 'You won!', ai: 'You lost.', draw: 'Draw.' }
            return `${outcome[result.value]} ${score}`
        }

        if (!game.hasStartedGame.value) return ''
        if (state.paused) return 'Game paused.'
        if (game.tilesInert.value && state.currentTurn === 'player') return 'Starting game.'

        const turn = state.currentTurn === 'player' ? 'Your turn.' : 'AI’s turn.'
        const event = lastEvent.value
        if (event?.type === 'resume') return `Game resumed. ${turn}`
        if (event?.type === 'timeout') return `Time is up. ${turn}`
        if (event?.type === 'move') {
            const actor = event.turn === 'player' ? 'You' : 'AI'
            return `${actor} chose ${event.color}. ${turn} ${score}`
        }

        return `${turn} ${score}`
    })

    return { gameAnnouncement }
}