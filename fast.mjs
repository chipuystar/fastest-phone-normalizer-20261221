import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// One pass over the input bytes. Digits of the current line are kept in a
// reused buffer; answers are written into a reused output buffer.
// Table values pack the allowed national lengths as bits (bit L set when
// length L is allowed) plus 4096 when the country has trunk prefix 0.
const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
let name = "";
for (const n of readdirSync(inDir)) {
  if (n.endsWith(".in")) { name = n; break; }
}
const data = readFileSync(inDir + "/" + name);
const table = new Int16Array(1000);
const rows = [
  1, 1024, 20, 5888, 27, 4608, 30, 1024, 31, 4608, 32, 4864, 33, 4608,
  34, 512, 39, 4032, 40, 4608, 41, 4608, 44, 5632, 45, 256, 46, 4992,
  47, 256, 48, 512, 49, 8128, 51, 4864, 52, 1024, 55, 7168, 56, 512,
  60, 5888, 61, 4608, 64, 5888, 65, 256, 66, 4864, 81, 5632, 82, 5888,
  84, 5632, 86, 7168, 90, 5120, 91, 5120, 92, 5632, 94, 4608, 212, 4608,
  234, 5376, 254, 4608, 351, 512, 353, 4992, 380, 4608, 420, 512,
  852, 256, 886, 4864, 966, 4608, 971, 4864, 972, 4864,
];
for (let i = 0; i < rows.length; i += 2) table[rows[i]] = rows[i + 1];

const dig = new Uint8Array(128);
let out = Buffer.allocUnsafe(data.length * 2 + 1024);
let op = 0;
const len = data.length;
let pos = 0;

while (pos < len) {
  let n = 0;
  let plus = 0;
  let bad = 0;
  // Scan the number part of one line.
  while (pos < len) {
    const c = data[pos++];
    if (c === 10) break;
    if (c >= 48 && c <= 57) {
      if (n < 128) dig[n] = c - 48;
      n++;
      continue;
    }
    if (c === 43) {
      if (plus || n > 0) bad = 1;
      plus = 1;
      continue;
    }
    if (c === 32 || c === 9 || c === 45 || c === 46 || c === 47 || c === 40 || c === 41) continue;
    if (c === 13) {
      if (pos >= len || data[pos] === 10) {
        if (pos < len) pos++;
        break;
      }
      bad = 1;
      while (pos < len && data[pos++] !== 10) {}
      break;
    }
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 35) {
      // Extension tail: find the line end, then check the marker form.
      let end = pos - 1;
      while (end < len && data[end] !== 10) end++;
      let lineEnd = end;
      if (lineEnd > pos - 1 && data[lineEnd - 1] === 13) lineEnd--;
      let i = pos - 1;
      if (data[i] === 35 || (data[i] | 32) === 120) {
        i++;
      } else if (
        i + 2 < lineEnd &&
        (data[i] | 32) === 101 && (data[i + 1] | 32) === 120 && (data[i + 2] | 32) === 116
      ) {
        // ext, ext. or extension, longest marker first.
        if (
          i + 8 < lineEnd &&
          (data[i + 3] | 32) === 101 && (data[i + 4] | 32) === 110 &&
          (data[i + 5] | 32) === 115 && (data[i + 6] | 32) === 105 &&
          (data[i + 7] | 32) === 111 && (data[i + 8] | 32) === 110
        ) i += 9;
        else if (i + 3 < lineEnd && data[i + 3] === 46) i += 4;
        else i += 3;
      } else {
        bad = 1;
      }
      if (!bad) {
        while (i < lineEnd && (data[i] === 32 || data[i] === 9)) i++;
        let extDigits = 0;
        while (i < lineEnd && data[i] >= 48 && data[i] <= 57) { i++; extDigits++; }
        while (i < lineEnd && (data[i] === 32 || data[i] === 9)) i++;
        if (extDigits < 1 || extDigits > 6 || i !== lineEnd) bad = 1;
      }
      pos = end < len ? end + 1 : end;
      break;
    }
    bad = 1;
    while (pos < len && data[pos++] !== 10) {}
    break;
  }

  let ok = 0;
  let nanp = 0;
  let start = 0;
  let clen = 0;
  let nat = 0;
  if (!bad && n > 0 && n <= 32) {
    if (!plus) {
      if (n >= 2 && dig[0] === 0 && dig[1] === 0) start = 2;
      else if (n >= 3 && dig[0] === 0 && dig[1] === 1 && dig[2] === 1) start = 3;
      else if (dig[0] === 0) bad = 1;
      else if (n === 10 && dig[0] >= 2) nanp = 1;
    }
    if (nanp) {
      ok = 1;
    } else if (!bad) {
      const rest = n - start;
      // No calling code begins with 0; without this guard a written
      // 044 would alias the numeric table entry for 44.
      if (rest > 0 && dig[start] === 0) bad = 1;
      let code = rest > 0 ? dig[start] : 0;
      clen = 1;
      let packed = rest > 0 ? table[code] : 0;
      if (!packed && rest >= 2) {
        code = code * 10 + dig[start + 1];
        clen = 2;
        packed = table[code];
      }
      if (!packed && rest >= 3) {
        code = code * 10 + dig[start + 2];
        clen = 3;
        packed = table[code];
      }
      if (packed && !bad) {
        nat = start + clen;
        if (packed >= 4096 && nat < n && dig[nat] === 0) nat++;
        const nl = n - nat;
        if (nl >= 1 && nl <= 11 && ((packed >> nl) & 1) === 1) {
          const first = dig[nat];
          if (code === 1 ? first >= 2 : code === 39 || first !== 0) ok = 1;
        }
      }
    }
  }

  if (op + 16 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger, 0, 0, op);
    out = bigger;
  }
  if (!ok) {
    out[op++] = 73; out[op++] = 78; out[op++] = 86; out[op++] = 65;
    out[op++] = 76; out[op++] = 73; out[op++] = 68; out[op++] = 10;
  } else if (nanp) {
    out[op++] = 43;
    out[op++] = 49;
    for (let i = 0; i < 10; i++) out[op++] = 48 + dig[i];
    out[op++] = 10;
  } else {
    out[op++] = 43;
    for (let i = start; i < start + clen; i++) out[op++] = 48 + dig[i];
    for (let i = nat; i < n; i++) out[op++] = 48 + dig[i];
    out[op++] = 10;
  }
}

writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", out.subarray(0, op));
