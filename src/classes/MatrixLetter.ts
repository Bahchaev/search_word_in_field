export class MatrixLetter {
    public value: string
    public row: number
    public column: number
    public id: string

    constructor(letter: string, row: number, column: number) {
        this.value = letter;
        this.column = column
        this.row = row
        this.id = `${row}-${column}`
    }

    public topLetter?: MatrixLetter
    public botLetter?: MatrixLetter
    public leftLetter?: MatrixLetter
    public rightLetter?: MatrixLetter
    public bgc?: string

    fillNeighbours(letters: MatrixLetter[]) {
        const topRow = this.row - 1
        const botRow = this.row + 1
        const leftCol = this.column - 1
        const rightCol = this.column + 1
        this.topLetter = letters.find((letter) => letter.row === topRow && letter.column === this.column)
        this.botLetter = letters.find((letter) => letter.row === botRow && letter.column === this.column)
        this.leftLetter = letters.find((letter) => letter.row === this.row && letter.column === leftCol)
        this.rightLetter = letters.find((letter) => letter.row === this.row && letter.column === rightCol)
    }

    public visited: boolean = false

    get searchableLetters(): MatrixLetter[] {
        return [this.topLetter, this.botLetter, this.leftLetter, this.rightLetter].filter((ml) => ml !== undefined)
    }

    check(value:string) {
        return value === this.value
    }
}
