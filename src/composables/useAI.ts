import type { Color } from '@/types/7Colors'

export const useAI = () => {
    const getBestColor = (
        region: Set<number>,
        cells: Color[],
        getNeighbors: (index: number) => number[],
        forbiddenColor: Color,
        expandRegion: (region: Set<number>, color: Color) => Set<number>
    ) => {
        const availableColors = new Set<Color>()

        region.forEach(index => {
            getNeighbors(index).forEach(neighbor => {
                if (region.has(neighbor)) return

                const color = cells[neighbor]

                if (color === forbiddenColor) return

                availableColors.add(color)
            })
        })

        let bestColor: Color | null = null
        let bestScore = -1

        availableColors.forEach(color => {
            const simulatedRegion = expandRegion(region, color)
            if (simulatedRegion.size <= bestScore) return

            bestScore = simulatedRegion.size
            bestColor = color
        })

        return bestColor
    }

    return {
        getBestColor
    }
}