<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { MatrixLetter } from '@/classes/MatrixLetter'
import SearchService from '@/classes/SearchService'
import type { SearchResult, SearchVariant } from '@/classes/SearchResult.ts'
import LettersGrid from '@/components/LettersGrid.vue'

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
const words = ref('ТОСТ РОСТ ПОСТ МОСТ ПОГОСТ МЕТАЛЛ РАМА ТУРЕЛЬ')
const allMatrixLetters = ref<MatrixLetter[]>([])
const searchResults = ref<SearchResult[]>([])

const searchList = computed(() => {
  return words.value.split(/[^\p{L}]+/u).filter(Boolean)
})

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
  allMatrixLetters.value = createMatrix(matrixWidth.value, matrixHeight.value)
  fillMatrix()
  searchService.updateMatrix(allMatrixLetters.value)
})

const searchService: SearchService = new SearchService([])

onMounted(() => {
  allMatrixLetters.value = createMatrix(matrixWidth.value, matrixHeight.value)
  fillMatrix()
  searchService.updateMatrix(allMatrixLetters.value)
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
  searchResults.value = searchService.search(searchList.value)
}

function searchWord(word: string) {
  const result = searchService.searchWord(word)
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
    <section class="config-section">
      <h3>1. Настройте количество строк и колонок</h3>
      <div class="config">
        <div>
          <label>количество колонок: </label>
          <input type="number" v-model="matrixWidth" />
        </div>

        <div>
          <label>количество строк: </label>
          <input type="number" v-model="matrixHeight" />
        </div>
      </div>
    </section>

    <section class="words-section">
      <h3>3. Введите слова для поиска через пробел</h3>
      <textarea v-model="words"></textarea>
    </section>

    <section class="matrix-section">
      <h3>2. Заполните матрицу</h3>
      <LettersGrid
        :all-matrix-letters="allMatrixLetters"
        :matrix-width="matrixWidth"
        :matrix-height="matrixHeight"
      ></LettersGrid>
    </section>

    <section class="search-section">
      <h3>4. Нажмите на слова, которые надо найти</h3>
      <div class="search-list">
        <span>SEARCH:</span>
        <button @click="searchAllWords">ALL</button>
        <span> -- </span>
        <button v-for="(word, index) in searchList" :key="index" @click="() => searchWord(word)">
          {{ word }}
        </button>
      </div>
    </section>

    <section class="result-section">
      <h3>5. Выберите результаты, которые надо подсветить в матрице</h3>
      <div class="results">
        <label :for="`search-all`">ВСЕ</label>
        <input
          type="checkbox"
          v-model="highlightAll"
          @change="toggleHighlightAll()"
          :id="`search-all`"
        />

        <div class="search-results">
          <div
            class="result"
            v-for="result in searchResults"
            :key="result.word"
            :style="`background-color: ${result.color}`"
          >
            <div>{{ result.word }}</div>
            <div class="variants">
              <div class="variant" v-for="(variant, index) in result.variants" :key="index">
                <label>
                  <input
                    type="checkbox"
                    v-model="variant.checked"
                    :id="`${result.word}-variant-${index}`"
                  />
                  {{ index }}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style lang="scss">
.content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
  padding: 10px;
}

.words-section {
  display: flex;
  flex-direction: column;
  textarea {
    display: flex;
    width: 100%;
    flex-grow: 1;
  }
}

.result-section {
  grid-column: span 2;
}

.config {
  display: flex;
  flex-direction: column;
  gap: 5px;

  input {
    max-width: 40px;
  }
}

.search-results {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 10px;
}

.result {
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

  label {
    width: 100%;
  }

  * {
    cursor: pointer;
    user-select: none;
  }

  &:hover {
    background-color: rgba(0, 0, 0, 0.2);
  }
}
</style>
