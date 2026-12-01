// Two table labels per row: A1, A2, B1, B2 … AA1, AA2.
export function tableLabels(count) {
  return Array.from({ length: count }, (_, index) => {
    let row = Math.floor(index / 2) + 1, name = ''
    while (row) { row--; name = String.fromCharCode(65 + row % 26) + name; row = Math.floor(row / 26) }
    return name + (index % 2 + 1)
  })
}
