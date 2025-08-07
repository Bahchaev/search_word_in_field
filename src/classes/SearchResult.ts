import type {MatrixLetter} from "@/classes/MatrixLetter.ts";

export type SearchVariant = {
  checked: boolean,
  matrixLetters: MatrixLetter[]
}

export class SearchResult {
  word: string;
  variants: SearchVariant[];
  color: string;

  constructor(word: string, variants: MatrixLetter[][], color: string = 'red') {
    this.word = word
    this.variants = variants.map(variant => ({
      checked: false,
      matrixLetters: variant
    }))
    this.color = color
  }
}
