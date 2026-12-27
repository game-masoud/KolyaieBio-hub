/*!
 * Lightweight Zero-Dependency QR Code SVG Generator
 * ISO/IEC 18004 — Byte Mode, ECC Level M, Versions 1–10 (up to ~213 UTF-8 bytes)
 */
(function (global) {
  "use strict";

  // Galois Field GF(256) with primitive polynomial 0x11D
  var GF_EXP = new Uint8Array(512);
  var GF_LOG = new Uint8Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) {
      GF_EXP[j] = GF_EXP[j - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    var gen = rsGeneratorPoly(ecCount);
    var res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (var i = 0; i < data.length; i++) {
      var coef = res[i];
      if (coef !== 0) {
        for (var j = 1; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version specs for ECC Level M: [totalDataCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, alignCenters[]]
  var VERSION_SPECS_M = [
    null,
    [16, 10, 1, 16, 0, 0, []],
    [28, 16, 1, 28, 0, 0, [6, 18]],
    [44, 26, 1, 44, 0, 0, [6, 22]],
    [64, 18, 2, 32, 0, 0, [6, 26]],
    [86, 24, 2, 43, 0, 0, [6, 30]],
    [108, 16, 4, 27, 0, 0, [6, 34]],
    [124, 18, 4, 31, 0, 0, [6, 22, 38]],
    [154, 22, 2, 38, 2, 39, [6, 24, 42]],
    [182, 22, 3, 36, 2, 37, [6, 26, 46]],
    [216, 26, 4, 43, 1, 44, [6, 28, 50]]
  ];

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (var v = 1; v < VERSION_SPECS_M.length; v++) {
      var countBits = v <= 9 ? 8 : 16;
      var capacityBits = VERSION_SPECS_M[v][0] * 8;
      if (4 + countBits + byteLen * 8 <= capacityBits) return v;
    }
    return -1;
  }

  function bchFormatInfo(mask) {
    // ECC Level M = 0b00
    var data = (0 << 3) | mask;
    var rem = data << 10;
    for (var i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function bchVersionInfo(version) {
    var rem = version << 12;
    for (var i = 17; i >= 12; i--) {
      if ((rem >> i) & 1) rem ^= 0x1f25 << (i - 12);
    }
    return (version << 12) | rem;
  }

  function encodeDataBits(bytes, version) {
    var spec = VERSION_SPECS_M[version];
    var totalDataBytes = spec[0];
    var countBits = version <= 9 ? 8 : 16;
    var bits = [];

    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }

    pushBits(4, 4); // Byte mode
    pushBits(bytes.length, countBits);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    var maxBits = totalDataBytes * 8;
    var terminator = Math.min(4, maxBits - bits.length);
    pushBits(0, terminator);
    while (bits.length % 8 !== 0) bits.push(0);

    var dataBytes = [];
    for (var k = 0; k < bits.length; k += 8) {
      var b = 0;
      for (var j = 0; j < 8; j++) b = (b << 1) | bits[k + j];
      dataBytes.push(b);
    }

    var pad = [0xec, 0x11];
    var p = 0;
    while (dataBytes.length < totalDataBytes) {
      dataBytes.push(pad[p % 2]);
      p++;
    }

    // Split into blocks & compute ECC
    var ecPerBlock = spec[1];
    var g1Count = spec[2], g1Len = spec[3];
    var g2Count = spec[4], g2Len = spec[5];
    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;

    for (var b1 = 0; b1 < g1Count; b1++) {
      var blk1 = new Uint8Array(dataBytes.slice(offset, offset + g1Len));
      dataBlocks.push(blk1);
      ecBlocks.push(rsEncode(blk1, ecPerBlock));
      offset += g1Len;
    }
    for (var b2 = 0; b2 < g2Count; b2++) {
      var blk2 = new Uint8Array(dataBytes.slice(offset, offset + g2Len));
      dataBlocks.push(blk2);
      ecBlocks.push(rsEncode(blk2, ecPerBlock));
      offset += g2Len;
    }

    // Interleave data codewords, then EC codewords
    var finalBytes = [];
    var maxDataLen = Math.max(g1Len, g2Len);
    for (var col = 0; col < maxDataLen; col++) {
      for (var bi = 0; bi < dataBlocks.length; bi++) {
        if (col < dataBlocks[bi].length) finalBytes.push(dataBlocks[bi][col]);
      }
    }
    for (var ecol = 0; ecol < ecPerBlock; ecol++) {
      for (var ebi = 0; ebi < ecBlocks.length; ebi++) {
        finalBytes.push(ecBlocks[ebi][ecol]);
      }
    }

    var finalBits = [];
    for (var fb = 0; fb < finalBytes.length; fb++) {
      for (var bit = 7; bit >= 0; bit--) finalBits.push((finalBytes[fb] >> bit) & 1);
    }
    // Remainder bits for versions 2–6 = 7
    if (version >= 2 && version <= 6) {
      for (var r = 0; r < 7; r++) finalBits.push(0);
    }
    return finalBits;
  }

  function createMatrix(version) {
    var size = version * 4 + 17;
    var mat = [];
    var isFunc = [];
    for (var y = 0; y < size; y++) {
      mat.push(new Int8Array(size));
      isFunc.push(new Uint8Array(size));
    }

    function setFunc(r, c, dark) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mat[r][c] = dark ? 1 : 0;
        isFunc[r][c] = 1;
      }
    }

    // Finder patterns + separators
    var finders = [[0, 0], [0, size - 7], [size - 7, 0]];
    for (var f = 0; f < finders.length; f++) {
      var fr = finders[f][0], fc = finders[f][1];
      for (var dy = -1; dy <= 7; dy++) {
        for (var dx = -1; dx <= 7; dx++) {
          var r = fr + dy, c = fc + dx;
          var inOuter = dy >= 0 && dy <= 6 && dx >= 0 && dx <= 6;
          var dark = false;
          if (inOuter) {
            var border = dy === 0 || dy === 6 || dx === 0 || dx === 6;
            var center = dy >= 2 && dy <= 4 && dx >= 2 && dx <= 4;
            dark = border || center;
          }
          setFunc(r, c, dark);
        }
      }
    }

    // Alignment patterns
    var centers = VERSION_SPECS_M[version][6];
    for (var i = 0; i < centers.length; i++) {
      for (var j = 0; j < centers.length; j++) {
        var ar = centers[i], ac = centers[j];
        if (isFunc[ar][ac]) continue;
        for (var ady = -2; ady <= 2; ady++) {
          for (var adx = -2; adx <= 2; adx++) {
            var adark = Math.max(Math.abs(ady), Math.abs(adx)) !== 1;
            setFunc(ar + ady, ac + adx, adark);
          }
        }
      }
    }

    // Timing patterns
    for (var t = 8; t < size - 8; t++) {
      if (!isFunc[6][t]) setFunc(6, t, t % 2 === 0);
      if (!isFunc[t][6]) setFunc(t, 6, t % 2 === 0);
    }

    // Dark module
    setFunc(4 * version + 9, 8, true);

    // Reserve format info areas
    for (var p = 0; p < 9; p++) {
      if (!isFunc[8][p]) setFunc(8, p, false);
      if (!isFunc[p][8]) setFunc(p, 8, false);
    }
    for (var q = 0; q < 8; q++) {
      setFunc(8, size - 1 - q, false);
      setFunc(size - 1 - q, 8, false);
    }

    // Version info for v >= 7
    if (version >= 7) {
      var vBits = bchVersionInfo(version);
      for (var vi = 0; vi < 18; vi++) {
        var darkBit = ((vBits >> vi) & 1) === 1;
        var a = size - 11 + (vi % 3);
        var b = Math.floor(vi / 3);
        setFunc(b, a, darkBit);
        setFunc(a, b, darkBit);
      }
    }

    return { size: size, mat: mat, isFunc: isFunc };
  }

  function drawFormatInfo(mat, size, mask) {
    var bits = bchFormatInfo(mask);
    // Copy 1: around top-left finder (MSB bit 14 at (8,0) down to LSB bit 0 at (0,8))
    for (var x = 0; x <= 5; x++) mat[8][x] = (bits >> (14 - x)) & 1;
    mat[8][7] = (bits >> 8) & 1;
    mat[8][8] = (bits >> 7) & 1;
    mat[7][8] = (bits >> 6) & 1;
    for (var y = 0; y <= 5; y++) mat[5 - y][8] = (bits >> (5 - y)) & 1;

    // Copy 2: bottom-left column (bits 14..8) & top-right row (bits 7..0)
    for (var b = 0; b <= 6; b++) mat[size - 1 - b][8] = (bits >> (14 - b)) & 1;
    for (var c = 0; c <= 7; c++) mat[8][size - 8 + c] = (bits >> (7 - c)) & 1;
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function placeDataAndMask(base, dataBits, mask) {
    var size = base.size;
    var mat = base.mat.map(function (row) { return new Int8Array(row); });
    var isFunc = base.isFunc;
    var idx = 0;
    var upward = true;

    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var r = upward ? size - 1 - step : step;
        for (var dx = 0; dx < 2; dx++) {
          var c = col - dx;
          if (isFunc[r][c]) continue;
          var bit = idx < dataBits.length ? dataBits[idx++] : 0;
          if (maskFn(mask, r, c)) bit ^= 1;
          mat[r][c] = bit;
        }
      }
      upward = !upward;
    }

    drawFormatInfo(mat, size, mask);
    return mat;
  }

  function penaltyScore(mat, size) {
    var score = 0;
    var r, c, run, last, darkCount = 0;

    // Rule 1: runs of same color >= 5
    for (r = 0; r < size; r++) {
      run = 1; last = mat[r][0];
      for (c = 1; c < size; c++) {
        if (mat[r][c] === last) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1; last = mat[r][c];
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (c = 0; c < size; c++) {
      run = 1; last = mat[0][c];
      for (r = 1; r < size; r++) {
        if (mat[r][c] === last) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1; last = mat[r][c];
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }

    // Rule 2: 2x2 blocks
    for (r = 0; r < size - 1; r++) {
      for (c = 0; c < size - 1; c++) {
        var v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Rule 3: finder-like pattern
    var p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    var p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    function matchLine(arr, len) {
      var hits = 0;
      for (var i = 0; i <= len - 11; i++) {
        var m1 = true, m2 = true;
        for (var k = 0; k < 11; k++) {
          if (arr[i + k] !== p1[k]) m1 = false;
          if (arr[i + k] !== p2[k]) m2 = false;
          if (!m1 && !m2) break;
        }
        if (m1 || m2) hits++;
      }
      return hits * 40;
    }
    for (r = 0; r < size; r++) score += matchLine(mat[r], size);
    var colArr = new Int8Array(size);
    for (c = 0; c < size; c++) {
      for (r = 0; r < size; r++) colArr[r] = mat[r][c];
      score += matchLine(colArr, size);
    }

    // Rule 4: dark ratio
    for (r = 0; r < size; r++) {
      for (c = 0; c < size; c++) if (mat[r][c]) darkCount++;
    }
    var percent = (darkCount * 100) / (size * size);
    score += Math.floor(Math.abs(percent - 50) / 5) * 10;

    return score;
  }

  function generateMatrix(text) {
    var bytes = toUtf8Bytes(String(text || ""));
    var version = pickVersion(bytes.length);
    if (version < 0) throw new Error("URL is too long for local QR encoder.");

    var dataBits = encodeDataBits(bytes, version);
    var base = createMatrix(version);
    var bestMask = 0;
    var bestScore = Infinity;
    var bestMat = null;

    for (var m = 0; m < 8; m++) {
      var candidate = placeDataAndMask(base, dataBits, m);
      var s = penaltyScore(candidate, base.size);
      if (s < bestScore) {
        bestScore = s;
        bestMask = m;
        bestMat = candidate;
      }
    }
    return { matrix: bestMat, size: base.size, version: version, mask: bestMask };
  }

  function renderSVG(text, opts) {
    opts = opts || {};
    var margin = typeof opts.margin === "number" ? opts.margin : 2;
    var dark = opts.dark || "#0F1E36";
    var light = opts.light || "#FFFFFF";
    var qr = generateMatrix(text);
    var total = qr.size + margin * 2;
    var parts = [];

    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c]) {
          parts.push("M" + (c + margin) + "," + (r + margin) + "h1v1h-1z");
        }
      }
    }

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + " " + total +
      '" shape-rendering="crispEdges" role="img" aria-label="QR Code">' +
      '<rect width="100%" height="100%" fill="' + light + '"/>' +
      '<path d="' + parts.join("") + '" fill="' + dark + '"/>' +
      "</svg>"
    );
  }

  function renderToCanvas(text, sizePx, opts) {
    opts = opts || {};
    sizePx = sizePx || 640;
    var margin = typeof opts.margin === "number" ? opts.margin : 4;
    var dark = opts.dark || "#0F1E36";
    var light = opts.light || "#FFFFFF";
    var qr = generateMatrix(text);
    var total = qr.size + margin * 2;
    var cell = Math.floor(sizePx / total);
    var actualSize = cell * total;
    var canvas = document.createElement("canvas");
    canvas.width = actualSize;
    canvas.height = actualSize;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, actualSize, actualSize);
    ctx.fillStyle = dark;
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c]) {
          ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
        }
      }
    }
    return canvas;
  }

  global.QRCodeLocal = {
    generateMatrix: generateMatrix,
    renderSVG: renderSVG,
    renderToCanvas: renderToCanvas
  };
})(window);
