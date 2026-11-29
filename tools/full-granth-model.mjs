// Original text, candidate alignment, and teaching completion are distinct.
// This comparison never changes source bytes and never authorizes a transplant.
export const LEVELS = Object.freeze(['simple', 'detailed', 'deep']);
export const LANGUAGES = Object.freeze(['en', 'pa']);
export const PROJECTION = 'REMOVE_ASCII_PERIOD_COMMA_SEMICOLON_COLLAPSE_WHITESPACE_V1';

export function pauseProjection(text) {
  if (typeof text !== 'string' || !text.trim()) throw Error('Empty original text');
  return text.replace(/[.,;]/g, '').replace(/\s+/gu, ' ').trim();
}

export function buildCandidateIndex(groups) {
  const index = new Map();
  for (const group of groups) {
    const projected = group.lines.map(line => pauseProjection(line.text));
    projected.forEach((first, start) => {
      if (!index.has(first)) index.set(first, []);
      index.get(first).push({group, projected, start});
    });
  }
  return index;
}

export function findCandidates(lines, index) {
  if (!Array.isArray(lines) || !lines.length) throw Error('Empty source unit');
  const projected = lines.map(line => pauseProjection(line.text));
  return (index.get(projected[0]) || []).filter(candidate =>
    candidate.start + projected.length <= candidate.projected.length &&
    projected.every((line, offset) => candidate.projected[candidate.start + offset] === line)
  ).map(({group, start}) => ({group, start,
    relation: lines.every((line, offset) => line.text === group.lines[start + offset].text)
      ? 'RAW_EXACT_SEQUENCE' : 'PAUSE_MARK_PROJECTION',
    scope: start === 0 && lines.length === group.lines.length ? 'WHOLE_GROUP' : 'PARTIAL_GROUP'
  }));
}

export function depthState(status = 'MISSING') {
  return Object.fromEntries(LANGUAGES.map(language => [language,
    Object.fromEntries(LEVELS.map(level => [level, status]))]));
}

