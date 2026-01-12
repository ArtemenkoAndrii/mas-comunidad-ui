<template>
  <NuxtLink
    v-if="id"
    :to="{ name: 'solicitudes-id', params: { id } }"
    class="bg-white rounded-lg px-5 py-4 flex flex-col gap-2 shadow-sm hover:shadow-md transition cursor-pointer group focus:outline-none focus:ring-2 focus:ring-blue-500"
    :aria-label="ariaLabel"
  >
    <div class="flex items-start gap-3">
      <div
        class="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-full bg-gray-100 text-xl text-blue-600 group-hover:bg-blue-50 transition"
        aria-hidden="true"
      >
        <i :class="['fas', iconClass]"></i>
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex gap-2">
          <div class="flex-1 min-w-0">
            <span class="block font-semibold text-base sm:text-lg leading-snug line-clamp-2">
              {{ title }}
            </span>
            <p v-if="text" class="text-sm text-gray-700 mt-1 line-clamp-2">
              {{ text }}
            </p>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-2 pl-1 sm:pl-2 shrink-0">
            <span
              v-if="tag"
              :class="['shrink-0 inline-flex items-center justify-center px-2 py-0.5 rounded text-xs font-bold whitespace-nowrap', tagColor]"
            >{{ tag }}</span>
            <span
              v-if="status"
              :class="['shrink-0 inline-flex items-center justify-center px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap', statusColor]"
            >{{ status }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="flex items-center text-gray-400 text-xs gap-2">
      <i class="fas fa-user-circle"></i>
      <span class="truncate">{{ authorDisplay }}</span>
      <span>•</span>
      <span>{{ time }}</span>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  id: string
  title: string
  tag?: string
  tagColor?: string
  status?: string
  statusColor?: string
  text?: string
  authorId?: string
  authorName?: string
  time?: string
}>()

const iconMap: Record<string, string> = {
  Problema: 'fa-triangle-exclamation',
  Pregunta: 'fa-question-circle',
  Sugerencia: 'fa-lightbulb',
  'Objetos perdidos': 'fa-box-open',
  default: 'fa-comment-dots',
}
const iconClass = computed(() => iconMap[props.tag as string] || iconMap.default)

// Показываем имя автора или «—»
const authorDisplay = computed(() => (props.authorName && props.authorName.trim()) ? props.authorName : '—')

const ariaLabel = computed(() =>
  `Solicitud: ${props.title}${props.status ? ', estado: ' + props.status : ''}${props.tag ? ', tipo: ' + props.tag : ''}`
)
</script>
