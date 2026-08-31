<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { MatrixLetter } from '@/classes/MatrixLetter'
import SearchService from '@/classes/SearchService'
import type { SearchResult, SearchVariant } from '@/classes/SearchResult.ts'

const matrixWidth = ref(20)
const matrixHeight = ref(20)
const matrix = ref(
  'ЖАМАРКФУЩТЮЦЪЛАЫГУБЗТДДРХТВЩДОХТЮЗБЩАЦАБЬЫЦЬАЭСТХСЧБИШЬЖХ' +
    'ЁЪУАЧЯЕЕЦЯЖЯТЛЬЁКЛБЖЩЁЧЩОКИЛЗКУЧЧЁИЧИЕЭДТСХВЗЮПВВМЩАЩУРАУ' +
    'РЬЙСЁПФТЗТНПРЭГДЩРШЫУТЬОНБЯСБГЬМБФЩЕЫВОИТМЬППЧЙОЯВГЪЁЫСХЙСЕ' +
    'ЁБТТГГЪНМУШЯЪЯЕЮШГЮААТСОГОПАРЯЯДРАЮЛПФРДСЙЦМНЗЗФМИЧЪЛЖЕЪСРХЬП' +
    'ЛЬООЖЩЪЕУФТЮЛУФНЬЫУЕУЩДНЦЮЦТУБЛАИХЛНМЙГШЛЁСЮКШФАЩДРЮНЦРРИ' +
    'ЖЬМАЭХЙЯНЬЛХЙУВОКЖЪЯЕДЪТСОРЫЦНЛАШАЗШНЮБЯЭЩХЬЛШЙЕЙФНВПТМЮШН' +
    'ЦСКАЫПЛПРЧУКСЯЭЮЧТЩХЫЁЧЙЪДЭЦКЙЙЩЛБЁШЙРЕЩГЖКЁЭИИПРЪХ',
)

const searchList: string[] = ['ТОСТ', 'РОСТ', 'ПОСТ', 'МОСТ', 'ПОГОСТ', 'МЕТАЛЛ', 'РАМА', 'ТУРЕЛЬ']

const allMatrixLetters = ref<MatrixLetter[]>([])
const searchService = ref<SearchService>(new SearchService([]))
const searchResults = ref<SearchResult[]>([])

// --- ЛОГИКА ДЛЯ ПЕРЕКЛЮЧЕНИЯ ИНПУТОВ ---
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
      allMatrixLetters.value[index - 1].value = ''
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
    i < allMatrixLetters.value.length && textIndex < pastedData.length;
    i++
  ) {
    allMatrixLetters.value[i].value = pastedData[textIndex]
    textIndex++

    // Ожидаем обновления Vue DOM и фокусируем последний заполненный инпут
    await nextTick()
    cellRefs.value[i]?.focus()
  }
}
// ----------------------------------------

const highlightedLetters = computed<{ color: string; mls: MatrixLetter[] }[]>(() => {
  return searchResults.value.flatMap((sr) =>
    sr.variants
      .filter((variant) => variant.checked)
      .flatMap((variant) => ({
        color: sr.color,
        mls: variant.matrixLetters,
      })),
  )
})

watch(highlightedLetters, (hls) => {
  allMatrixLetters.value.forEach((ml) => {
    ml.bgc = undefined
  })
  hls.forEach((hl) => {
    hl.mls.forEach((ml) => {
      ml.bgc = hl.color
    })
  })
})

// При изменении размеров сетки сбрасываем массив рефов
watch([matrixWidth, matrixHeight], () => {
  cellRefs.value = []
  allMatrixLetters.value = createMatrix(matrixWidth.value, matrixHeight.value)
  fillMatrix()
})

onMounted(() => {
  allMatrixLetters.value = createMatrix(matrixWidth.value, matrixHeight.value)
  fillMatrix()
  searchService.value = new SearchService(allMatrixLetters.value)
})

function createMatrix(width: number, height: number) {
  const ls: MatrixLetter[] = new Array(width * height).fill(null).map((letter, letterIdx) => {
    const row = Math.trunc(letterIdx / width)
    const column = letterIdx - row * width
    return new MatrixLetter(letterIdx, row, column)
  })
  ls.forEach((letter) => letter.fillNeighbours(ls))
  return ls
}

function fillMatrix() {
  allMatrixLetters.value.forEach((letter) => {
    letter.value = matrix.value[letter.idx]
  })
}

function searchAllWords() {
  searchResults.value = searchService.value.search(searchList)
}

function searchWord(word: string) {
  const result = searchService.value.searchWord(word)
  searchResults.value = [result]
}

const highlightAll = ref<boolean>(false)

function toggleHighlightAll() {
  if (highlightAll.value) {
    searchResults.value.forEach((result: SearchResult) => {
      result.variants.forEach((v: SearchVariant) => {
        v.checked = true
      })
    })
  } else {
    searchResults.value.forEach((result: SearchResult) => {
      result.variants.forEach((v: SearchVariant) => {
        v.checked = false
      })
    })
  }
}
</script>

<template>
  <div class="content">
    <span>matrixWidth</span>
    <input type="number" v-model="matrixWidth" />

    <span>matrixHeight</span>
    <input type="number" v-model="matrixHeight" />

    <textarea name="" id="" :cols="matrixWidth" :rows="matrixHeight" v-model="matrix"></textarea>

    <div class="matrix" :style="`grid-template-columns: repeat(${matrixWidth}, 1fr);`">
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

    <div class="search-list">
      <span>SEARCH:</span>
      <button @click="searchAllWords">ALL</button>
      <span> -- </span>
      <button v-for="(word, index) in searchList" :key="index" @click="() => searchWord(word)">
        {{ word }}
      </button>
    </div>

    <div class="results">
      <label :for="`search-all`">RESULTS</label>
      <input
        type="checkbox"
        v-model="highlightAll"
        @change="toggleHighlightAll()"
        :id="`search-all`"
      />
      <div class="search-results">
        <div
          class="result variants"
          v-for="result in searchResults"
          :key="result.word"
          :style="`background-color: ${result.color}`"
        >
          <div class="variant" v-for="(variant, index) in result.variants" :key="index">
            <input
              type="checkbox"
              v-model="variant.checked"
              :id="`${result.word}-variant-${index}`"
            />
            <label :for="`${result.word}-variant-${index}`">
              {{ variant.matrixLetters.map((ml) => ml.value).join('') }}
            </label>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.content {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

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
}

.search-results {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 10px;
}

.variants {
  padding: 5px;
  border: 1px solid gray;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
}

.variant {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  cursor: pointer;
  * {
    cursor: pointer;
    user-select: none;
  }

  &:hover {
    background-color: rgba(0, 0, 0, 0.1);
  }
}
</style>
