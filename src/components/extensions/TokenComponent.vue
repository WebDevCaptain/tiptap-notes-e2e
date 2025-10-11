<script setup lang="ts">
import { NodeViewWrapper } from '@tiptap/vue-3'
import { computed, inject, ref, type Ref } from 'vue'
import type { Token } from '@/stores/notes'

const props = defineProps({
  node: {
    type: Object,
    required: true,
  },
})

// Inject tokens from the editor component
const tokens = inject<Ref<Token[]>>('tokens')
const showTooltip = ref(false)

const tokenName = computed(() => props.node.attrs.tokenName)

const tokenValue = computed(() => {
  if (!tokens?.value) return undefined
  const token = tokens.value.find((t) => t.id === tokenName.value)
  return token?.value
})

const displayText = computed(() => `{{ ${tokenName.value} }}`)
</script>

<template>
  <NodeViewWrapper as="span" class="token-wrapper">
    <span
      class="token-node"
      :data-token-name="tokenName"
      :data-token-value="tokenValue"
      @mouseenter="showTooltip = true"
      @mouseleave="showTooltip = false"
    >
      {{ displayText }}
    </span>
    <span v-if="showTooltip && tokenValue" class="token-tooltip">
      {{ tokenValue }}
    </span>
  </NodeViewWrapper>
</template>

<style scoped>
.token-wrapper {
  position: relative;
  display: inline;
}

.token-node {
  background: #e1f5fe;
  color: #0277bd;
  padding: 0.125rem 0.375rem;
  border-radius: 3px;
  font-weight: 500;
  font-size: 0.95em;
  border: 1px solid #b3e5fc;
  cursor: help;
  white-space: nowrap;
}

.token-tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: #24292e;
  color: white;
  border-radius: 6px;
  font-size: 0.875rem;
  white-space: nowrap;
  z-index: 1000;
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.token-tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-top-color: #24292e;
}
</style>
