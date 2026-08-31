<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { MatrixLetter } from '@/classes/MatrixLetter.ts'

const props = defineProps<{
  allMatrixLetters: MatrixLetter[]
  matrixWidth: number
  matrixHeight: number
}>()

const cellRefs = ref<(HTMLInputElement | null)[]>([])

// Заполняем массив рефов строго по индексам ячеек
const setCellRef = (el: any, index: number) => {
  if (el) {
    cellRefs.value[index] = el as HTMLInputElement
  }
}

// 1. Посимвольный ввод вперед
const handleInput = (event: Event, index: number) => {
  const target = event.target as HTMLInputElement
  // Если ввели символ и есть следующий инпут — фокус вперед
  if (target.value.length === 1 && index < cellRefs.value.length - 1) {
    cellRefs.value[index + 1]?.focus()
  }
}

// 2. Стирание через Backspace назад
const handleKeyDown = (event: KeyboardEvent, index: number) => {
  const target = event.target as HTMLInputElement
  // Переходим назад, только если нажали Backspace и инпут уже пустой
  if (event.key === 'Backspace' && target.value.length === 0 && index > 0) {
    const prevInput = cellRefs.value[index - 1]
    if (prevInput) {
      prevInput.focus()
      // Дополнительно стираем значение в предыдущей ячейке, как при обычном стирании текста
      props.allMatrixLetters[index - 1].value = ''
    }
  }
}

// 3. Вставка длинного текста (Paste)
const handlePaste = async (event: ClipboardEvent, startIndex: number) => {
  event.preventDefault() // Отменяем стандартную вставку во внутренности одного инпута

  const pastedData = event.clipboardData?.getData('text') || ''
  let textIndex = 0

  // Проходим по ячейкам начиная со стартовой и заполняем их текстом из буфера
  for (
    let i = startIndex;
    i < props.allMatrixLetters.length && textIndex < pastedData.length;
    i++
  ) {
    props.allMatrixLetters[i].value = pastedData[textIndex]
    textIndex++

    // Ожидаем обновления Vue DOM и фокусируем последний заполненный инпут
    await nextTick()
    cellRefs.value[i]?.focus()
  }
}

// При изменении размеров сетки сбрасываем массив рефов
watch([props.matrixWidth, props.matrixHeight], () => {
  cellRefs.value = []
})
</script>

<template>
  <div class="matrix" :style="`grid-template-columns: repeat(${props.matrixWidth}, 1fr);`">
    <input
      v-for="(letter, letterIdx) in allMatrixLetters"
      :key="letterIdx"
      :ref="(el) => setCellRef(el, letterIdx)"
      class="cell"
      :style="`background-color: ${letter.bgc}`"
      v-model="letter.value"
      maxlength="1"
      @input="handleInput($event, letterIdx)"
      @keydown="handleKeyDown($event, letterIdx)"
      @paste="handlePaste($event, letterIdx)"
    />
  </div>
</template>

<style scoped lang="scss">
.matrix {
  width: min-content;
  display: grid;
  background-color: black;
  gap: 1px;
  padding: 1px;
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background-color: white;
  outline: none;
  border: none;
  text-align: center;
}
</style>
