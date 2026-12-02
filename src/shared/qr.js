// Minimal ISO/IEC 18004 QR Code encoder (Byte mode, EC Level M, Versions 1–10) with zero external dependencies.

const EC_M_SPECS = [
  null,
  { total: 26, data: 16, ec: 10, g1: 1, d1: 16, g2: 0, d2: 0, align: [] },
  { total: 44, data: 28, ec: 16, g1: 1, d1: 28, g2: 0, d2: 0, align: [6, 18] },
  { total: 70, data: 44, ec: 26, g1: 1, d1: 44, g2: 0, d2: 0, align: [6, 22] },
  { total: 100, data: 64, ec: 18, g1: 2, d1: 32, g2: 0, d2: 0, align: [6, 26] },
  { total: 134, data: 86, ec: 24, g1: 2, d1: 43, g2: 0, d2: 0, align: [6, 30] },
  { total: 172, data: 108, ec: 16, g1: 4, d1: 27, g2: 0, d2: 0, align: [6, 34] },
  { total: 196, data: 124, ec: 18, g1: 4, d1: 31, g2: 0, d2: 0, align: [6, 22, 38] },
  { total: 242, data: 154, ec: 22, g1: 2, d1: 38, g2: 2, d2: 39, align: [6, 24, 42] },
  { total: 292, data: 182, ec: 22, g1: 3, d1: 36, g2: 2, d2: 37, align: [6, 26, 46] },
  { total: 346, data: 216, ec: 26, g1: 4, d1: 43, g2: 1, d2: 44, align: [6, 28, 50] },
]

const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
for (let i = 0, x = 1; i < 255; i++) {
  GF_EXP[i] = x
  GF_LOG[x] = i
  x = x & 0x80 ? (x << 1) ^ 0x11d : x << 1
}
for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]
}

function rsGenerator(degree) {
  let poly = [1]
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0)
    const factor = GF_EXP[i]
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], factor)
    }
    poly = next
  }
  return poly
}

function rsRemainder(data, ecCount) {
  const gen = rsGenerator(ecCount)
  const rem = new Array(ecCount).fill(0)
  for (const byte of data) {
    const factor = byte ^ rem[0]
    rem.shift()
    rem.push(0)
    if (factor !== 0) {
      for (let i = 0; i < ecCount; i++) rem[i] ^= gfMul(gen[i + 1], factor)
    }
  }
  return rem
}

function bchFormatInfo(mask) {
  // Error correction level M = 00 in bits 4..3.
  const data = mask & 7
  let rem = data << 10
  for (let bit = 14; bit >= 10; bit--) {
    if ((rem >> bit) & 1) rem ^= 0x537 << (bit - 10)
  }
  return ((data << 10) | rem) ^ 0x5412
}

function golayVersionInfo(version) {
  let rem = version << 12
  for (let bit = 17; bit >= 12; bit--) {
    if ((rem >> bit) & 1) rem ^= 0x1f25 << (bit - 12)
  }
  return (version << 12) | rem
}

function encodeCodewords(bytes) {
  let version = 0
  for (let v = 1; v < EC_M_SPECS.length; v++) {
    const countBits = v < 10 ? 8 : 16
    const totalBits = 4 + countBits + bytes.length * 8
    if (Math.ceil(totalBits / 8) <= EC_M_SPECS[v].data) {
      version = v
      break
    }
  }
  if (!version) throw new Error('QR payload exceeds supported length.')

  const spec = EC_M_SPECS[version]
  const bits = []
  const pushBits = (value, width) => {
    for (let i = width - 1; i >= 0; i--) bits.push((value >> i) & 1)
  }

  pushBits(0b0100, 4) // Byte mode
  pushBits(bytes.length, version < 10 ? 8 : 16)
  for (const byte of bytes) pushBits(byte, 8)

  const maxBits = spec.data * 8
  pushBits(0, Math.min(4, maxBits - bits.length))
  while (bits.length % 8 !== 0) bits.push(0)

  const data = []
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b]
    data.push(byte)
  }
  for (let pad = 0; data.length < spec.data; pad++) data.push(pad % 2 === 0 ? 0xec : 0x11)

  const dataBlocks = []
  const ecBlocks = []
  let offset = 0
  for (let i = 0; i < spec.g1 + spec.g2; i++) {
    const len = i < spec.g1 ? spec.d1 : spec.d2
    const block = data.slice(offset, offset + len)
    offset += len
    dataBlocks.push(block)
    ecBlocks.push(rsRemainder(block, spec.ec))
  }

  const interleaved = []
  const maxDataLen = Math.max(spec.d1, spec.d2)
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) if (i < block.length) interleaved.push(block[i])
  }
  for (let i = 0; i < spec.ec; i++) {
    for (const block of ecBlocks) interleaved.push(block[i])
  }
  return { version, spec, codewords: interleaved }
}

const MASK_FNS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
]

function placeFunctionPatterns(version, spec) {
  const size = version * 4 + 17
  const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1))
  const fixed = Array.from({ length: size }, () => new Uint8Array(size))

  const setFixed = (r, c, dark) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r][c] = dark ? 1 : 0
      fixed[r][c] = 1
    }
  }

  const drawFinder = (top, left) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
        const dark = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4))
        setFixed(top + dr, left + dc, dark)
      }
    }
  }

  drawFinder(0, 0)
  drawFinder(0, size - 7)
  drawFinder(size - 7, 0)

  for (const rCenter of spec.align) {
    for (const cCenter of spec.align) {
      const overlapsFinder =
        (rCenter <= 8 && cCenter <= 8) ||
        (rCenter <= 8 && cCenter >= size - 9) ||
        (rCenter >= size - 9 && cCenter <= 8)
      if (overlapsFinder) continue
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1
          setFixed(rCenter + dr, cCenter + dc, dark)
        }
      }
    }
  }

  for (let i = 8; i < size - 8; i++) {
    setFixed(6, i, i % 2 === 0)
    setFixed(i, 6, i % 2 === 0)
  }
  setFixed(size - 8, 8, true) // Dark module

  // Reserve format info cells.
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      setFixed(8, i, false)
      setFixed(i, 8, false)
    }
  }
  for (let i = 0; i < 8; i++) setFixed(8, size - 1 - i, false)
  for (let i = 0; i < 7; i++) setFixed(size - 1 - i, 8, false)

  if (version >= 7) {
    const info = golayVersionInfo(version)
    for (let i = 0; i < 18; i++) {
      const dark = Boolean((info >> i) & 1)
      const a = Math.floor(i / 3)
      const b = size - 11 + (i % 3)
      setFixed(a, b, dark)
      setFixed(b, a, dark)
    }
  }

  return { size, grid, fixed }
}

function drawFormatInfo(grid, size, mask) {
  const info = bchFormatInfo(mask)
  for (let i = 0; i < 15; i++) {
    const dark = (info >> (14 - i)) & 1
    if (i < 6) grid[8][i] = dark
    else if (i < 8) grid[8][i + 1] = dark
    else if (i === 8) grid[7][8] = dark
    else grid[14 - i][8] = dark

    if (i < 7) grid[size - 1 - i][8] = dark
    else grid[8][size - 15 + i] = dark
  }
}

function penaltyScore(grid, size) {
  let score = 0
  for (let r = 0; r < size; r++) {
    let runRow = 1
    let runCol = 1
    for (let c = 1; c < size; c++) {
      runRow = grid[r][c] === grid[r][c - 1] ? runRow + 1 : (score += runRow >= 5 ? runRow - 2 : 0, 1)
      runCol = grid[c][r] === grid[c - 1][r] ? runCol + 1 : (score += runCol >= 5 ? runCol - 2 : 0, 1)
    }
    if (runRow >= 5) score += runRow - 2
    if (runCol >= 5) score += runCol - 2
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = grid[r][c]
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3
    }
  }
  let dark = 0
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += grid[r][c]
  const pct = (dark * 100) / (size * size)
  score += Math.floor(Math.abs(pct - 50) / 5) * 10
  return score
}

export function createQrMatrix(text) {
  if (typeof text !== 'string' || !text.length) throw new Error('QR text is required.')
  const bytes = new TextEncoder().encode(text)
  const { version, spec, codewords } = encodeCodewords(bytes)
  const { size, grid: baseGrid, fixed } = placeFunctionPatterns(version, spec)

  const bitStream = []
  for (const byte of codewords) {
    for (let b = 7; b >= 0; b--) bitStream.push((byte >> b) & 1)
  }

  let bestGrid = null
  let bestScore = Infinity
  for (let mask = 0; mask < 8; mask++) {
    const grid = baseGrid.map(row => new Int8Array(row))
    const maskFn = MASK_FNS[mask]
    let bitIdx = 0
    let upward = true
    for (let right = size - 1; right > 0; right -= 2) {
      if (right === 6) right = 5
      for (let i = 0; i < size; i++) {
        const r = upward ? size - 1 - i : i
        for (let offset = 0; offset < 2; offset++) {
          const c = right - offset
          if (fixed[r][c]) continue
          const bit = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0
          grid[r][c] = maskFn(r, c) ? bit ^ 1 : bit
        }
      }
      upward = !upward
    }
    drawFormatInfo(grid, size, mask)
    const score = penaltyScore(grid, size)
    if (score < bestScore) {
      bestScore = score
      bestGrid = grid
    }
  }
  return bestGrid.map(row => Array.from(row, cell => cell === 1))
}
