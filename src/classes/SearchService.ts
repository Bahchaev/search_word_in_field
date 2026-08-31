import {MatrixLetter} from "@/classes/MatrixLetter";
import {SearchResult} from "@/classes/SearchResult.ts";

export default class SearchService {
  allMatrixLetters: MatrixLetter[] = []
  colors: string[] = [
    '#CD5C5C',
    '#FFA07A',
    '#FF0000',
    '#8B0000',
    '#FFC0CB',
    '#FF1493',
    '#FFA500',
    '#FFFF00',
    '#FFFACD',
    '#EE82EE',
    '#8A2BE2',
    '#F4A460',
    '#8B4513',
    '#ADFF2F',
    '#32CD32',
    '#808000',
    '#00FFFF',
    '#7FFFD4',
    '#4682B4',
    '#0000FF',
    '#808080',
    '#778899'
  ]

  constructor(letters: MatrixLetter[]) {
    this.updateMatrix(letters)
  }

  updateMatrix(matrix: MatrixLetter[]) {
    this.allMatrixLetters = matrix
  }


  search(words: string[]) {
    return words.map((word, idx) => this.searchWord(word, this.colors[idx]))
  }

  searchWord(word: string, color?: string) {
    const variants = this.check(word)
    const resultColor = color ?? this.colors[0]
    return new SearchResult(word, variants, resultColor)
  }

  private check(word: string, searchVariants: MatrixLetter[][] = [], letterIdx: number = 0, visitedMatrixLettersIds: string[] = [], checkArray: MatrixLetter[] = this.allMatrixLetters) {
    const searchLetter = word[letterIdx]
    checkArray
      .filter((matrixLetter) => ![...visitedMatrixLettersIds].includes(matrixLetter.id))
      .forEach((matrixLetter) => {
        const match = matrixLetter.check(searchLetter)
        if (match) {
          const wholeWordFound = letterIdx + 1 === word.length
          if (wholeWordFound) {
            const wordMatrixLetters = [...visitedMatrixLettersIds.map(id => this.allMatrixLetters.find(ml => ml.id === id)!), matrixLetter]
            searchVariants.push(wordMatrixLetters)
            return
          }

          const nextLetterIdx = letterIdx + 1
          const newVisitedMatrixLettersIds = [...visitedMatrixLettersIds, matrixLetter.id]
          const newCheckArrays = matrixLetter.searchableLetters
          this.check(word, searchVariants, nextLetterIdx, newVisitedMatrixLettersIds, newCheckArrays)
        }
      })
    return searchVariants
  }
}
