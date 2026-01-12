import type { Config } from 'tailwindcss'
import headlessUi from '@headlessui/tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{vue,js,ts}',        // 🟢 охватывает app.vue, app/pages, app/components
    './components/**/*.{vue,js,ts}', // если что-то лежит вне app
    './*.{vue,js,ts}'                // корневой app.vue, если не попал
  ],
  theme: {
    extend: {}
  },
  plugins: [headlessUi]
}

export default config
