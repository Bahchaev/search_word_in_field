<script setup lang="ts">
import {computed, onMounted, ref, watch} from "vue";
import {MatrixLetter} from "@/classes/MatrixLetter";
import SearchService from "@/classes/SearchService";
import type {SearchResult, SearchVariant} from "@/classes/SearchResult.ts";

const matrixSize: number = 20
const matrix: string =
  'ЖАМАРКФУЩТЮЦЪЛАЫГУБЗТДДРХТВЩДОХТЮЗБЩАЦАБЬЫЦЬАЭСТХСЧБИШЬЖХ' +
  'ЁЪУАЧЯЕЕЦЯЖЯТЛЬЁКЛБЖЩЁЧЩОКИЛЗКУЧЧЁИЧИЕЭДТСХВЗЮПВВМЩАЩУРАУ' +
  'РЬЙСЁПФТЗТНПРЭГДЩРШЫУТЬОНБЯСБГЬМБФЩЕЫВОИТМЬППЧЙОЯВГЪЁЫСХЙСЕ' +
  'ЁБТТГГЪНМУШЯЪЯЕЮШГЮААТСОГОПАРЯЯДРАЮЛПФРДСЙЦМНЗЗФМИЧЪЛЖЕЪСРХЬП' +
  'ЛЬООЖЩЪЕУФТЮЛУФНЬЫУЕУЩДНЦЮЦТУБЛАИХЛНМЙГШЛЁСЮКШФАЩДРЮНЦРРИ' +
  'ЖЬМАЭХЙЯНЬЛХЙУВОКЖЪЯЕДЪТСОРЫЦНЛАШАЗШНЮБЯЭЩХЬЛШЙЕЙФНВПТМЮШН' +
  'ЦСКАЫПЛПРЧУКСЯЭЮЧТЩХЫЁЧЙЪДЭЦКЙЙЩЛБЁШЙРЕЩГЖКЁЭИИПРЪХ'

const searchList: string[] = ['ТОСТ', 'РОСТ', 'ПОСТ', 'МОСТ', 'ПОГОСТ', 'МЕТАЛЛ', 'РАМА', 'ТУРЕЛЬ']

const allMatrixLetters = ref<MatrixLetter[]>([])
const searchService = ref<SearchService>(new SearchService([]))
const searchResults = ref<SearchResult[]>([])

const highlightedLetters = computed<{ color: string, mls: MatrixLetter[] }[]>(() => {
  return searchResults.value.flatMap(sr => sr.variants.filter(variant => variant.checked).flatMap(variant => ({
    color: sr.color,
    mls: variant.matrixLetters
  })))
})

watch(highlightedLetters, (hls) => {
  allMatrixLetters.value.forEach((ml) => {
    ml.bgc = undefined
  })
  hls.forEach((hl) => {
    hl.mls.forEach(ml => {
      ml.bgc = hl.color
    })
  })
})

onMounted(() => {
  createLetters()
  searchService.value = new SearchService(allMatrixLetters.value)
})

function createLetters() {
  const ls: MatrixLetter[] = matrix.split('').filter(letter => ![' '].includes(letter)).map((letter, letterIdx) => {
    const row = Math.trunc(letterIdx / matrixSize)
    const column = letterIdx - (row * matrixSize)
    return new MatrixLetter(letter, row, column)
  })
  ls.forEach(letter => letter.fillNeighbours(ls))
  allMatrixLetters.value = ls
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
        v.checked = true;
      })
    })
  } else {
    searchResults.value.forEach((result: SearchResult) => {
      result.variants.forEach((v: SearchVariant) => {
        v.checked = false;
      })
    })
  }
}
</script>

<template>
  <div class="content">
    <div class="matrix" :style="`grid-template-columns: repeat(${matrixSize}, 1fr);`">
      <template v-for="(letter, letterIdx) in allMatrixLetters" :key="letterIdx">
        <div class="cell" :style="`background-color: ${letter.bgc}`">{{ letter.value }}</div>
      </template>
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
      <input type="checkbox" v-model="highlightAll" @change="toggleHighlightAll()"
             :id="`search-all`">
      <div class="search-results">
        <div class="result variants" v-for="(result) in searchResults" :key="result.word" :style="`background-color: ${result.color}`">
          <div class="variant" v-for="(variant, index) in result.variants" :key="index">
            <input type="checkbox" v-model="variant.checked"
                   :id="`${result.word}-variant-${index}`">
            <label :for="`${result.word}-variant-${index}`">
              {{ variant.matrixLetters.map(ml => ml.value).join('') }}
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
  padding: 1px
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background-color: white;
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
    user-select: none
  }

  &:hover {
    background-color: rgba(0, 0, 0, 0.1);
  };
}
</style>
