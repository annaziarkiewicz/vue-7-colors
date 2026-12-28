import { ref } from 'vue'

import type { Color } from '@/types/7Colors'

export const colors: Color[] = [
    'mint', 'teal',
    'rose', 'cherry',
    'navy', 'sky',
    'skin'
]

export const useMap = () => {
    const cols = 19
    const rows = 13

    const cells = ref<Color[]>([])

    const randomColor = () => colors[Math.floor(Math.random() * colors.length)]

    const getNeighbors = (index: number) => {
        const x = index % cols
        const y = Math.floor(index / cols)

        return [
            x > 0 ? index - 1 : null,
            x < cols - 1 ? index + 1 : null,
            y > 0 ? index - cols : null,
            y < rows - 1 ? index + cols : null
        ].filter((item): item is number => item !== null)
    }

    const expandRegion = (region: Set<number>, color: Color) => {
        const expanded = new Set(region)

        for (const index of expanded) {
            for (const neighbor of getNeighbors(index)) {
                if (cells.value[neighbor] === color) expanded.add(neighbor)
            }
        }

        return expanded
    }

    const getRegion = (startIndex: number) => expandRegion(new Set([startIndex]), cells.value[startIndex])

    const initMap = () => {
        const aiIndex = cols * rows - 1
        const maxStartRegionSize = 8
        let attempts = 0

        do {
            cells.value = Array.from({ length: cols * rows }, () => randomColor())
            attempts++
        } while (
            attempts < 100 &&
            (
                cells.value[0] === cells.value[aiIndex] ||
                getRegion(0).size > maxStartRegionSize ||
                getRegion(aiIndex).size > maxStartRegionSize
            )
        )

        if (cells.value[0] === cells.value[aiIndex]) {
            const availableColors = colors.filter(color => color !== cells.value[0])

            cells.value[aiIndex] = availableColors[Math.floor(Math.random() * availableColors.length)]
        }
    }

    const floodFill = (startIndex: number, newColor: Color) => {
        const targetColor = cells.value[startIndex]

        if (targetColor === newColor) return

        const region = getRegion(startIndex)

        region.forEach(index => {
            cells.value[index] = newColor
        })
    }

    return {
        cells,
        cols,
        colors,
        expandRegion,
        floodFill,
        getNeighbors,
        getRegion,
        initMap,
        rows
    }
}