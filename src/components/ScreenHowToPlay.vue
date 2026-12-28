<template>
    <ScreenContainer
        class="az-how-to-play"
        close-label="Close instructions"
        heading="How to play"
        description="This is a classic strategic board game where every color choice expands your area. You start in the top-left corner, the AI starts in the bottom-right corner, and both sides take turns capturing connected tiles. Win by claiming at least 50% of the board or controlling more tiles when no moves remain."
        variant="navy"
        @close="emit('close')"
    >
        <div class="az-how-to-play__content">
            <div class="az-how-to-play__row">
                <ScreenSection heading="Game elements:">
                    <div class="az-elements">
                        <div v-for="color in colors" :key="color" class="az-elements__item">
                            <TileBox :tile-size="48" :variant="color" />
                            <span>{{ color }} tile</span>
                        </div>
                    </div>
                </ScreenSection>

                <div class="az-controls">
                    <ScreenSection heading="Game controls:">
                        <div class="az-controls__item">
                            <div class="az-controls__item-mouse">
                                <ScreenMouse button="left" />
                            </div>

                            <div class="az-controls__item-name">
                                click a tile to choose its color
                            </div>
                        </div>
                    </ScreenSection>

                    <ScreenSection class="az-controls__accessibility" heading="Accessibility:">
                        <div class="az-controls__item">
                            <div class="az-controls__item-key">
                                <ScreenKey key-type="arrows" />
                            </div>

                            <div class="az-controls__item-name">
                                move between tiles
                            </div>
                        </div>

                        <div class="az-controls__item">
                            <div class="az-controls__item-key">
                                <ScreenKey key-type="word">Enter / Space</ScreenKey>
                            </div>

                            <div class="az-controls__item-name">
                                confirm color choice
                            </div>
                        </div>
                    </ScreenSection>
                </div>

                <ScreenShortcuts />
            </div>

            <ScreenSection
                heading="Game scoring:"
                description="Your score is the number of tiles you control after your first move. Equal scores mean a draw."
            />
        </div>
    </ScreenContainer>
</template>

<script lang="ts" setup>
import { ScreenContainer, ScreenKey, ScreenMouse, ScreenSection, ScreenShortcuts, TileBox } from 'vue-design-system'

import { colors } from '@/composables/useMap'

const emit = defineEmits<{
    (event: 'close'): void
}>()
</script>

<style lang="scss" scoped>
.az-how-to-play {
    &__content {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 36px;
        color: $color-grey-400;
    }

    &__row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr)) 190px;
        align-items: flex-start;
        gap: 36px;

        [class$='item'] {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 12px;
        }
    }

    .az-elements {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }

    .az-controls {
        display: flex;
        flex-direction: column;
        gap: 8px;

        &__accessibility {
            margin-block-start: 24px;
        }

        &__item-mouse {
            flex-shrink: 0;
        }

        &__item-key {
            min-height: 40px;
            display: flex;
            flex-shrink: 0;
            align-items: center;
        }
    }
}
</style>