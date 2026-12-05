// Self-contained Jaro-Winkler similarity (0-1). Implemented locally rather
// than pulling in a large general-purpose NLP toolkit for one function —
// the `natural` package's synchronous WordNet/corpus loading added well
// over 100s to both install and every cold import in this environment,
// which is disproportionate for a single string-distance metric.

function jaroSimilarity(a, b) {
  if (a === b) return 1;
  const aLen = a.length;
  const bLen = b.length;
  if (aLen === 0 || bLen === 0) return 0;

  const matchDistance = Math.floor(Math.max(aLen, bLen) / 2) - 1;
  const aMatches = new Array(aLen).fill(false);
  const bMatches = new Array(bLen).fill(false);

  let matches = 0;
  for (let i = 0; i < aLen; i++) {
    const start = Math.max(0, i - matchDistance);
    const end = Math.min(i + matchDistance + 1, bLen);
    for (let j = start; j < end; j++) {
      if (bMatches[j] || a[i] !== b[j]) continue;
      aMatches[i] = true;
      bMatches[j] = true;
      matches++;
      break;
    }
  }

  if (matches === 0) return 0;

  let transpositions = 0;
  let k = 0;
  for (let i = 0; i < aLen; i++) {
    if (!aMatches[i]) continue;
    while (!bMatches[k]) k++;
    if (a[i] !== b[k]) transpositions++;
    k++;
  }

  return (matches / aLen + matches / bLen + (matches - transpositions / 2) / matches) / 3;
}

function jaroWinklerSimilarity(a, b, { prefixScale = 0.1, maxPrefixLength = 4 } = {}) {
  const jaro = jaroSimilarity(a, b);
  let prefixLength = 0;
  const maxLen = Math.min(maxPrefixLength, a.length, b.length);
  while (prefixLength < maxLen && a[prefixLength] === b[prefixLength]) prefixLength++;
  return jaro + prefixLength * prefixScale * (1 - jaro);
}

export function fuzzySimilarity(textA, textB) {
  if (!textA || !textB) return 0;
  return jaroWinklerSimilarity(textA.toLowerCase(), textB.toLowerCase());
}
