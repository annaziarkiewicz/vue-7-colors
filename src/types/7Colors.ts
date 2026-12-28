export type GameScreen = 'game' | 'highScores' | 'howToPlay' | 'menu'

export type Color = 'mint' | 'teal' | 'rose' | 'cherry' | 'navy' | 'sky' | 'skin'

export type Turn = 'ai' | 'player'

export type GameResult = Turn | 'draw'

export interface GameState {
    aiTiles: number
    currentTurn: Turn
    paused: boolean
    playerTiles: number
    time: number
}

export type GameEvent = { type: 'move', turn: Turn, color: Color } | { type: 'timeout' | 'resume' }