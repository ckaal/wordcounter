const BRACKETED_GROUP_PATTERN = /(\([^()]*\)|\[[^[\]]*\])/gu;
const YEAR_PATTERN = /\b(?:19|20)\d{2}[a-z]?\b/iu;
const EXACT_YEAR_PATTERN = /^(?:19|20)\d{2}$/u;
const LEADING_SIGNAL_TEXT_PATTERN =
  /^(?:see(?: also)?|e\.g\.,?|i\.e\.,?|cf\.|compare|contra)\s+/iu;
const PINPOINT_PATTERN =
  /^,\s*(?:p|pp|para|paras|chap|chaps|sec|secs)\.\s*\d+[A-Za-z]?(?:\s*[-–]\s*\d+[A-Za-z]?)?$/iu;
const YEAR_ONLY_ENTRY_PATTERN =
  /(?:19|20)\d{2}[a-z]?(?:,\s*(?:p|pp|para|paras|chap|chaps|sec|secs)\.\s*\d+[A-Za-z]?(?:\s*[-–]\s*\d+[A-Za-z]?)?)?/gu;
const WORD_PATTERN = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
const AUTHOR_TOKEN_PATTERN =
  /^(?:[A-Z][\p{L}'’.-]*\.?|[A-Z]{2,}|(?:[A-Z]\.){1,})$/u;
const CHICAGO_NOTE_START_PATTERN =
  /^(?:\d{1,3}[.)]|\[\d{1,3}\]|[ivxlcdm]{1,6}[.)]|[¹²³⁴⁵⁶⁷⁸⁹⁰]+)\s+/iu;
const CHICAGO_PLAIN_NOTE_START_PATTERN = /^\d{1,3}\s+/u;
const CHICAGO_CUE_PATTERN =
  /\b(?:ibid\.|idem\.|trans\.|ed\.|eds\.|vol\.|no\.|pp?\.|press|university|journal|archive|retrieved|doi)\b/iu;
const NUMBERED_HEADING_PATTERN = /^\d+(?:\.\d+)*\.?\s+/u;
const APPENDIX_HEADING_PATTERN =
  /^appendix(?:es)?\s+(?:[a-z]|\d+|[ivxlcdm]+)\b/iu;
const REFERENCE_HEADING_PATTERN =
  /^(?:references|reference list|bibliography|works cited)\b/iu;
const REFERENCE_ENTRY_PREFIX_PATTERN =
  /^[A-Z][\p{L}'’-]+,\s+(?:(?:[A-Z]\.){1,4}|[A-Z][\p{L}'’.-]+(?:\s+[A-Z][\p{L}'’.-]+){0,3})\s*$/u;
const REFERENCE_ENTRY_SUFFIX_PATTERN =
  /^\.\s+(?:["“”']?[A-Z]|\()/u;

const GENERIC_NON_CITATION_PREFIXES = [
  "appendix",
  "chapter",
  "day",
  "equation",
  "figure",
  "group",
  "model",
  "month",
  "note",
  "phase",
  "quarter",
  "sample",
  "section",
  "study",
  "table",
  "trial",
  "version",
  "week",
  "year",
];

const CONNECTOR_WORDS = new Set([
  "&",
  "al.",
  "and",
  "da",
  "de",
  "del",
  "della",
  "der",
  "di",
  "et",
  "of",
  "the",
  "van",
  "von",
  "y",
]);

const FUNCTION_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "been",
  "being",
  "but",
  "by",
  "for",
  "from",
  "had",
  "has",
  "have",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "them",
  "there",
  "these",
  "they",
  "this",
  "to",
  "was",
  "were",
  "which",
  "with",
]);

const SENTENCE_VERB_PATTERN =
  /\b(?:is|are|was|were|be|being|been|have|has|had|shows?|suggests?|indicates?|demonstrates?|argues?|examines?|investigates?|focuses?|uses?|used|finds?|found|reported|reports?)\b/iu;

const CATEGORY_DEFINITIONS = [
  {
    id: "abstract",
    label: "Abstract",
    aliases: ["abstract", "summary", "executive summary"],
  },
  {
    id: "introduction-background",
    label: "Introduction / Background",
    aliases: [
      "introduction",
      "background",
      "theoretical background",
      "conceptual background",
      "context",
      "research context",
      "study context",
      "overview",
      "project overview",
      "study overview",
    ],
  },
  {
    id: "literature-review-rationale",
    label: "Literature Review / Rationale",
    aliases: [
      "literature review",
      "review of literature",
      "rationale",
      "justification",
      "aims",
      "objectives",
      "research questions",
      "hypotheses",
      "predictions",
      "research aims",
      "study aims",
      "study objectives",
    ],
  },
  {
    id: "method-methodology",
    label: "Method / Methodology",
    aliases: [
      "method",
      "methods",
      "methodology",
      "design",
      "research design",
      "study design",
      "experimental design",
      "design and procedure",
    ],
  },
  {
    id: "participants-sample",
    label: "Participants / Sample",
    aliases: [
      "participants",
      "sample",
      "sampling",
      "recruitment",
      "participant characteristics",
      "demographics",
      "baseline characteristics",
      "sample characteristics",
    ],
  },
  {
    id: "materials-measures",
    label: "Materials / Measures",
    aliases: [
      "materials",
      "measures",
      "questionnaires",
      "instruments",
      "apparatus",
      "stimuli",
      "materials and measures",
      "experimental materials",
      "stimulus materials",
      "task materials",
      "measures and materials",
    ],
  },
  {
    id: "procedure",
    label: "Procedure",
    aliases: [
      "procedure",
      "data collection",
      "task procedure",
      "experimental procedure",
      "study procedure",
      "protocol",
    ],
  },
  {
    id: "ethics",
    label: "Ethics",
    aliases: [
      "ethics",
      "ethical considerations",
      "consent",
      "debrief",
      "data protection",
      "confidentiality",
      "ethical approval",
      "participant safety",
    ],
  },
  {
    id: "data-analysis-statistics",
    label: "Data Analysis / Statistics",
    aliases: [
      "data analysis",
      "statistical analysis",
      "data preparation",
      "data screening",
      "data cleaning",
      "missing data",
      "outliers",
      "assumption checks",
      "normality",
      "reliability analysis",
      "cronbach's alpha",
      "cronbachs alpha",
      "descriptive statistics",
      "inferential statistics",
      "correlation analysis",
      "correlational analysis",
      "regression analysis",
      "mediation analysis",
      "moderation analysis",
      "preliminary analyses",
      "manipulation checks",
      "quality control",
      "preprocessing",
      "pre-processing",
      "sensitivity analyses",
    ],
  },
  {
    id: "results-findings",
    label: "Results / Findings",
    aliases: [
      "results",
      "findings",
      "hypothesis testing",
      "primary analysis",
      "secondary analysis",
      "exploratory analysis",
      "supplementary analyses",
      "behavioural results",
      "behavioral results",
      "neuroimaging results",
      "erp results",
      "fmri results",
    ],
  },
  {
    id: "discussion",
    label: "Discussion",
    aliases: [
      "discussion",
      "general discussion",
      "interpretation of findings",
      "summary of findings",
      "strengths",
      "implications",
      "recommendations",
      "clinical implications",
      "practical implications",
    ],
  },
  {
    id: "limitations",
    label: "Limitations",
    aliases: [
      "limitations",
      "methodological limitations",
      "measurement limitations",
      "study limitations",
    ],
  },
  {
    id: "future-research",
    label: "Future Research",
    aliases: [
      "future research",
      "future directions",
      "future work",
      "next steps",
    ],
  },
  {
    id: "conclusion",
    label: "Conclusion",
    aliases: ["conclusion", "conclusions", "closing remarks"],
  },
  {
    id: "references",
    label: "References",
    aliases: ["references", "reference list", "bibliography", "works cited"],
  },
  {
    id: "appendices-supplementary",
    label: "Appendices / Supplementary Material",
    aliases: [
      "appendix",
      "appendices",
      "supplementary materials",
      "supplementary information",
      "supporting information",
      "supplementary analyses",
      "supplementary methods",
      "supplementary results",
    ],
  },
  {
    id: "front-matter-other",
    label: "Front Matter / Other",
    aliases: [
      "acknowledgements",
      "acknowledgments",
      "declaration",
      "contents",
      "table of contents",
      "list of tables",
      "list of figures",
      "list of abbreviations",
    ],
  },
  {
    id: "other-uncategorised",
    label: "Other / Uncategorised",
    aliases: [],
  },
];

const CATEGORY_OPTIONS = CATEGORY_DEFINITIONS.map(({ id, label }) => ({
  id,
  label,
}));
const CATEGORY_LABEL_BY_ID = new Map(
  CATEGORY_DEFINITIONS.map(({ id, label }) => [id, label]),
);
const AUTO_EXCLUDED_SECTION_CATEGORIES = new Set([
  "references",
  "appendices-supplementary",
]);

const confidenceTerms = {
  hedging: {
    label: "Hedging term",
    highlightLabel: "Hedging term",
    direction: "decrease",
    defaultWeight: -2,
    maxImpact: -18,
    warningType: "Overly cautious",
    terms: [
      "may",
      "might",
      "could",
      "possibly",
      "potentially",
      "perhaps",
      "arguably",
      "relatively",
      "somewhat",
      "partly",
      "partially",
      "broadly",
      "generally",
      "cautiously",
      "tentative",
      "preliminary",
      { phrase: "appears to", weight: -3 },
      { phrase: "seems to", weight: -3 },
      { phrase: "tends to", weight: -3 },
      { phrase: "suggests", weight: -2 },
      { phrase: "may suggest", weight: -4 },
      { phrase: "could suggest", weight: -4 },
      { phrase: "is likely to", weight: -3 },
      { phrase: "is unlikely to", weight: -3 },
      { phrase: "may be explained by", weight: -4 },
      { phrase: "might be due to", weight: -4 },
      { phrase: "to some extent", weight: -4 },
    ],
  },
  certainty: {
    label: "Strong certainty term",
    highlightLabel: "Strong certainty term",
    direction: "increase",
    defaultWeight: 3,
    maxImpact: 16,
    warningType: "Possibly overconfident",
    terms: [
      "clearly",
      "definitely",
      "undoubtedly",
      "certainly",
      "proves",
      "confirms",
      "demonstrates",
      "shows",
      "establishes",
      "always",
      "never",
      "entirely",
      "completely",
      "directly",
      "conclusively",
      "unquestionably",
      "inevitably",
      "necessarily",
      { phrase: "without doubt", weight: 4 },
    ],
  },
  evidence: {
    label: "Evidence phrase",
    highlightLabel: "Evidence phrase",
    direction: "increase",
    defaultWeight: 3,
    maxImpact: 18,
    warningType: "Evidence-supported",
    terms: [
      { phrase: "evidence suggests", weight: 4 },
      { phrase: "findings suggest", weight: 4 },
      { phrase: "results indicate", weight: 4 },
      { phrase: "the data indicate", weight: 4 },
      { phrase: "this supports", weight: 3 },
      { phrase: "this is consistent with", weight: 3 },
      { phrase: "this aligns with", weight: 3 },
      { phrase: "this pattern suggests", weight: 4 },
      { phrase: "previous research has shown", weight: 4 },
      { phrase: "prior research indicates", weight: 4 },
      { phrase: "the association between", weight: 3 },
      { phrase: "the observed relationship", weight: 3 },
      "statistically significant",
      "significant association",
      "correlation",
      "effect size",
      "confidence interval",
      { pattern: /\bp\s*(?:=|<)\s*[0-9.]+/giu, label: "p-value", weight: 4 },
      { pattern: /\bα\s*=\s*[0-9.]+/giu, label: "alpha level", weight: 3 },
      { pattern: /\br\s*=\s*[-+]?[0-9.]+/giu, label: "correlation coefficient", weight: 3 },
      { pattern: /\bβ\s*=\s*[-+]?[0-9.]+/giu, label: "beta coefficient", weight: 3 },
      { pattern: /\bOR\s*=\s*[-+]?[0-9.]+/gu, label: "odds ratio", weight: 3 },
      { pattern: /\bCI\b/gu, label: "confidence interval", weight: 2 },
    ],
  },
  causal: {
    label: "Causal overclaim risk",
    highlightLabel: "Causal overclaim risk",
    direction: "increase",
    defaultWeight: 2,
    maxImpact: 10,
    warningType: "Causal overclaim risk",
    terms: [
      "causes",
      "caused",
      "leads to",
      "results in",
      "produces",
      "determines",
      "due to",
      "because of",
      "responsible for",
      "impact on",
      "effect on",
      "influence on",
    ],
  },
  balanced: {
    label: "Balanced evaluation",
    highlightLabel: "Balanced evaluation",
    direction: "increase",
    defaultWeight: 2,
    maxImpact: 12,
    warningType: "Balanced academic tone",
    terms: [
      "however",
      "nevertheless",
      "although",
      "while",
      "whereas",
      "in contrast",
      "despite",
      "therefore",
      "consequently",
      "this suggests",
      "this may indicate",
      "one limitation",
      "a limitation is",
      "alternative explanation",
      "shared-method variance",
      "confounding",
      "cannot determine",
      "should be interpreted cautiously",
      "future research",
    ],
  },
  vague: {
    label: "Vague wording",
    highlightLabel: "Vague wording",
    direction: "decrease",
    defaultWeight: -2,
    maxImpact: -12,
    warningType: "Weak/vague wording detected",
    terms: [
      "various",
      "several",
      "many factors",
      "important",
      "significant implications",
      "plays a role",
      "complex",
      "multifaceted",
      "in today's society",
      "in todays society",
      "it could be argued",
      "it is important to consider",
      "this highlights",
      "this emphasises",
      "this emphasizes",
      "a range of",
      "some research",
      "things",
      "aspects",
      "factors",
      "issues",
    ],
  },
};

const confidenceRules = {
  baseScore: 50,
  citationWeight: 4,
  citationMaxImpact: 8,
  shortParagraphWordCount: 24,
  veryShortParagraphWordCount: 10,
  longParagraphWordCount: 190,
  veryLongParagraphWordCount: 280,
  heavyHedgingThreshold: 4,
  strongCertaintyThreshold: 3,
  vagueThreshold: 2,
  causalMitigationTerms: [
    "correlation",
    "association",
    "cross-sectional",
    "self-report",
    "cannot infer causality",
    "causal inference",
  ],
  repetition: {
    categoryClusterBonus: 4,
    categoryClusterMinCount: 3,
    categoryClusterScore: 14,
    categoryClusterWindowWords: 42,
    exactRepeatClusterBonus: 8,
    exactRepeatScore: 16,
    highThreshold: 60,
    mediumThreshold: 34,
    minimumTrackedLength: 3,
    veryCloseRepeatScore: 22,
    veryCloseWindowWords: 16,
    windowWords: 34,
  },
};

const CATEGORY_ALIAS_LOOKUP = new Map();
const CATEGORY_ALIAS_ENTRIES = [];

for (const definition of CATEGORY_DEFINITIONS) {
  for (const alias of definition.aliases) {
    const normalisedAlias = normaliseLooseText(alias);
    if (!normalisedAlias) {
      continue;
    }

    CATEGORY_ALIAS_LOOKUP.set(normalisedAlias, definition.id);
    CATEGORY_ALIAS_ENTRIES.push({
      alias: normalisedAlias,
      category: definition.id,
      length: normalisedAlias.length,
    });
  }
}

CATEGORY_ALIAS_ENTRIES.sort((left, right) => right.length - left.length);

function createExclusionOverrideState() {
  return {
    manualExcludedIds: new Set(),
    manualIncludedIds: new Set(),
  };
}

function createSectionOverrideState() {
  return {
    forcedHeadingIds: new Set(),
    removedHeadingIds: new Set(),
    categoryByLineId: new Map(),
    includeBySectionId: new Map(),
    threshold: 58,
  };
}

function getOverrideSet(value) {
  return value instanceof Set ? value : new Set();
}

function getOverrideMap(value) {
  return value instanceof Map ? value : new Map();
}

function normaliseExclusionOverrideState(overrideState) {
  return {
    manualExcludedIds: getOverrideSet(overrideState?.manualExcludedIds),
    manualIncludedIds: getOverrideSet(overrideState?.manualIncludedIds),
  };
}

function normaliseSectionOverrideState(overrideState) {
  return {
    forcedHeadingIds: getOverrideSet(overrideState?.forcedHeadingIds),
    removedHeadingIds: getOverrideSet(overrideState?.removedHeadingIds),
    categoryByLineId: getOverrideMap(overrideState?.categoryByLineId),
    includeBySectionId: getOverrideMap(overrideState?.includeBySectionId),
    threshold:
      typeof overrideState?.threshold === "number" ? overrideState.threshold : 58,
  };
}

function pruneSetToIds(valueSet, validIds) {
  for (const value of valueSet) {
    if (!validIds.has(value)) {
      valueSet.delete(value);
    }
  }
}

function pruneMapToKeys(valueMap, validKeys) {
  for (const key of valueMap.keys()) {
    if (!validKeys.has(key)) {
      valueMap.delete(key);
    }
  }
}

function normaliseSettings(settings) {
  return {
    excludeApa: Boolean(settings?.excludeApa),
    excludeChicago: Boolean(settings?.excludeChicago),
    excludeYearOnly: Boolean(settings?.excludeYearOnly),
    highlightConfidence: Boolean(settings?.highlightConfidence),
    highlightExclusions: Boolean(settings?.highlightExclusions),
  };
}

function normaliseInputText(text) {
  return String(text ?? "").replace(/\r\n?/gu, "\n");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function countWords(text) {
  const matches = String(text ?? "").match(WORD_PATTERN);
  return matches ? matches.length : 0;
}

function getWords(text) {
  return String(text ?? "").match(WORD_PATTERN) ?? [];
}

function formatNumber(value) {
  return Number(value).toLocaleString("en-GB");
}

function formatDecimal(value, digits = 1) {
  return Number(value).toLocaleString("en-GB", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function pluralise(count, singular, plural) {
  return count === 1 ? singular : plural;
}

function formatList(items) {
  if (!items.length) {
    return "";
  }

  if (items.length === 1) {
    return items[0];
  }

  if (items.length === 2) {
    return `${items[0]} and ${items[1]}`;
  }

  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;")
    .replace(/'/gu, "&#39;");
}

function escapeRegExp(text) {
  return String(text ?? "").replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function normaliseLooseText(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[–—]/gu, " ")
    .replace(/[^\p{L}\p{N}\s/:.&-]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function createPhrasePattern(phrase) {
  const text = String(phrase ?? "").trim();
  const escaped = escapeRegExp(text).replace(/\s+/gu, "\\s+");
  const startsWithWord = /^[\p{L}\p{N}]/u.test(text);
  const endsWithWord = /[\p{L}\p{N}]$/u.test(text);

  return new RegExp(
    `${startsWithWord ? "\\b" : ""}${escaped}${endsWithWord ? "\\b" : ""}`,
    "giu",
  );
}

function prepareConfidenceTermConfig(config) {
  return Object.entries(config).map(([key, group]) => ({
    ...group,
    key,
    terms: group.terms
      .map((term) => {
        if (typeof term === "string") {
          return {
            label: term,
            pattern: createPhrasePattern(term),
            phrase: term,
            weight: group.defaultWeight,
          };
        }

        return {
          label: term.label ?? term.phrase ?? group.label,
          pattern: term.pattern ?? createPhrasePattern(term.phrase),
          phrase: term.phrase ?? term.label ?? group.label,
          weight:
            typeof term.weight === "number" ? term.weight : group.defaultWeight,
        };
      })
      .sort(
        (left, right) =>
          right.pattern.source.length - left.pattern.source.length,
      ),
  }));
}

const preparedConfidenceTerms = prepareConfidenceTermConfig(confidenceTerms);
const preparedCausalMitigationPatterns = confidenceRules.causalMitigationTerms.map(
  (term) => createPhrasePattern(term),
);

function normaliseAuthorText(authorText) {
  return String(authorText ?? "")
    .replace(/\[[A-Z]{2,}\]/gu, " ")
    .replace(/[,&]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function cleanAuthorToken(token) {
  return String(token ?? "").replace(/^[^0-9\p{L}&]+|[^0-9\p{L}.&'’-]+$/gu, "");
}

function isLikelyAuthorText(authorText) {
  const normalised = normaliseAuthorText(authorText);

  if (
    !normalised ||
    /[0-9=%]/u.test(normalised) ||
    /[:/"“”]/u.test(authorText) ||
    /\b(?:doi|https?|www)\b/iu.test(normalised)
  ) {
    return false;
  }

  const words = normalised.split(/\s+/u);
  if (words.length > 8) {
    return false;
  }

  const meaningfulWords = words.filter(
    (word) => !CONNECTOR_WORDS.has(word.toLowerCase()),
  );

  if (!meaningfulWords.length) {
    return false;
  }

  const condensed = meaningfulWords.join(" ").toLowerCase();
  if (
    GENERIC_NON_CITATION_PREFIXES.some((prefix) => condensed.startsWith(prefix))
  ) {
    return false;
  }

  return meaningfulWords.some((word) => /[A-Z]/u.test(word));
}

function splitCitationSegments(groupText) {
  return String(groupText ?? "")
    .split(/\s*;\s*/u)
    .flatMap((segment) => segment.split(/\s*,\s*as cited in\s+/iu))
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function extractCitationEntries(groupText) {
  return splitCitationSegments(groupText).filter((segment) => {
    const cleanedSegment = segment.replace(LEADING_SIGNAL_TEXT_PATTERN, "").trim();
    const yearMatch = cleanedSegment.match(YEAR_PATTERN);

    if (!yearMatch || yearMatch.index === undefined) {
      return false;
    }

    const authorText = cleanedSegment
      .slice(0, yearMatch.index)
      .replace(/,\s*$/u, "")
      .trim();
    const trailingText = cleanedSegment
      .slice(yearMatch.index + yearMatch[0].length)
      .trim();

    if (!authorText || !isLikelyAuthorText(authorText)) {
      return false;
    }

    return !trailingText || PINPOINT_PATTERN.test(trailingText);
  });
}

function extractNarrativeEntries(groupText) {
  const matches = Array.from(
    String(groupText ?? "").matchAll(YEAR_ONLY_ENTRY_PATTERN),
    (match) => match[0].trim(),
  );

  if (!matches.length) {
    return [];
  }

  let residue = String(groupText ?? "");
  for (const entry of matches) {
    residue = residue.replace(entry, " ");
  }

  residue = residue.replace(/[;,\s]+/gu, " ").trim();
  return residue.length === 0 ? matches : [];
}

function buildEntrySpans(rawText, groupStart, contents) {
  const spans = [];
  let cursor = 0;

  for (const content of contents) {
    let foundIndex = rawText.indexOf(content, cursor);
    if (foundIndex === -1) {
      foundIndex = rawText.indexOf(content);
    }

    if (foundIndex === -1) {
      spans.push({
        spanEnd: groupStart + rawText.length,
        spanStart: groupStart,
      });
      continue;
    }

    spans.push({
      spanEnd: groupStart + foundIndex + content.length,
      spanStart: groupStart + foundIndex,
    });
    cursor = foundIndex + content.length;
  }

  return spans;
}

function createEntry(groupId, index, options) {
  return {
    autoExcluded: false,
    content: options.content,
    displayText: options.displayText,
    id: `${groupId}:entry:${index}`,
    kind: options.kind,
    matchEnd: options.matchEnd,
    matchStart: options.matchStart,
    rule: options.rule,
    section: options.section,
  };
}

function createGroup(options) {
  return {
    emptyReplacement: options.emptyReplacement,
    end: options.end,
    entries: options.entries,
    rawText: options.rawText,
    renderIncluded: options.renderIncluded,
    start: options.start,
  };
}

function splitLinesWithMeta(text) {
  const rawLines = String(text ?? "").split("\n");
  let cursor = 0;

  const lines = rawLines.map((rawText, index) => {
    const start = cursor;
    const end = start + rawText.length;
    const fullEnd = end + (index < rawLines.length - 1 ? 1 : 0);
    cursor = fullEnd;

    const trimmed = rawText.trim();
    const idBase = normaliseLooseText(trimmed).replace(/\s+/gu, "-").slice(0, 48);

    return {
      end,
      fullEnd,
      lineId: `line:${index + 1}:${idBase || "blank"}`,
      lineNumber: index + 1,
      rawText,
      start,
      trimmed,
      wordCount: countWords(trimmed),
    };
  });

  let previousNonEmptyIndex = null;
  for (let index = 0; index < lines.length; index += 1) {
    lines[index].previousNonEmptyIndex = previousNonEmptyIndex;
    if (lines[index].trimmed) {
      previousNonEmptyIndex = index;
    }
  }

  let nextNonEmptyIndex = null;
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    lines[index].nextNonEmptyIndex = nextNonEmptyIndex;
    if (lines[index].trimmed) {
      nextNonEmptyIndex = index;
    }
  }

  for (let index = 0; index < lines.length; index += 1) {
    lines[index].prevBlank = index === 0 || !lines[index - 1].trimmed;
    lines[index].nextBlank = index === lines.length - 1 || !lines[index + 1].trimmed;
  }

  return lines;
}

function getLinePrefixBeforeIndex(text, index) {
  const lineStart = text.lastIndexOf("\n", index - 1) + 1;
  return text.slice(lineStart, index).replace(/[ \t]+$/u, "");
}

function getLineSuffixAfterIndex(text, index) {
  const nextBreak = text.indexOf("\n", index);
  return nextBreak === -1 ? text.slice(index) : text.slice(index, nextBreak);
}

function looksLikeReferenceEntryContext(prefixText, suffixText) {
  const trimmedPrefix = String(prefixText ?? "").trim();
  const trimmedSuffix = String(suffixText ?? "").trimStart();

  return (
    REFERENCE_ENTRY_PREFIX_PATTERN.test(trimmedPrefix) &&
    REFERENCE_ENTRY_SUFFIX_PATTERN.test(trimmedSuffix)
  );
}

function isReferenceEntryBracketContext(text, start, rawGroup) {
  return looksLikeReferenceEntryContext(
    getLinePrefixBeforeIndex(text, start),
    getLineSuffixAfterIndex(text, start + rawGroup.length),
  );
}

function classifyChicagoFootnoteLine(line, text) {
  const trimmed = line.trimmed;
  if (!trimmed) {
    return null;
  }

  const punctuatedStartMatch = trimmed.match(CHICAGO_NOTE_START_PATTERN);
  const bareStartMatch = punctuatedStartMatch
    ? null
    : trimmed.match(CHICAGO_PLAIN_NOTE_START_PATTERN);
  const startMatch = punctuatedStartMatch ?? bareStartMatch;
  if (!startMatch) {
    return null;
  }

  const usesBareNumber = Boolean(bareStartMatch);
  const remainder = trimmed.slice(startMatch[0].length).trim();
  if (countWords(remainder) < 4) {
    return null;
  }

  let score = 0;

  if (
    /^(?:[A-Z][\p{L}'’-]+,\s+[A-Z][\p{L}'’.-]+(?:\s+[A-Z][\p{L}'’.-]+){0,3}|[A-Z][\p{L}'’-]+(?:\s+[A-Z][\p{L}'’-]+){1,3}),/u.test(
      remainder,
    )
  ) {
    score += 12;
  }

  if ((remainder.match(/,/gu) ?? []).length >= 2) {
    score += 8;
  }

  if (YEAR_PATTERN.test(remainder)) {
    score += 8;
  }

  if (/\([^)]*(?:19|20)\d{2}[^)]*\)[,:]?\s*\d/u.test(remainder)) {
    score += 6;
  }

  if (CHICAGO_CUE_PATTERN.test(remainder)) {
    score += 8;
  }

  if (/["“”]/u.test(remainder)) {
    score += 4;
  }

  if (countWords(remainder) <= 6 && (remainder.match(/,/gu) ?? []).length === 0) {
    score -= 14;
  }

  if (usesBareNumber) {
    score -= 4;
  }

  if (score < (usesBareNumber ? 22 : 18)) {
    return null;
  }

  const rawText = text.slice(line.start, line.fullEnd);
  const groupId = `detected-chicago:${line.lineId}`;

  return createGroup({
    emptyReplacement: "",
    end: line.fullEnd,
    entries: [
      createEntry(groupId, 0, {
        content: trimmed,
        displayText: trimmed,
        kind: "Chicago footnote",
        matchEnd: line.end,
        matchStart: line.start,
        rule: "chicago",
        section: "detected",
      }),
    ],
    rawText,
    renderIncluded() {
      return rawText;
    },
    start: line.start,
  });
}

function classifyBracketedCitationGroup(rawGroup, start) {
  const innerText = rawGroup.slice(1, -1).trim();
  if (!YEAR_PATTERN.test(innerText)) {
    return null;
  }

  const citationEntries = extractCitationEntries(innerText);
  const candidateSegments = splitCitationSegments(innerText);

  if (!citationEntries.length || citationEntries.length !== candidateSegments.length) {
    return null;
  }

  const openingBracket = rawGroup[0];
  const closingBracket = rawGroup[rawGroup.length - 1];
  const groupId = `detected-apa-bracketed:${start}:${rawGroup.length}`;
  const spans = buildEntrySpans(rawGroup, start, citationEntries);

  return createGroup({
    emptyReplacement: " ",
    end: start + rawGroup.length,
    entries: citationEntries.map((entry, index) =>
      createEntry(groupId, index, {
        content: entry,
        displayText: `${openingBracket}${entry}${closingBracket}`,
        kind: "APA bracketed citation",
        matchEnd: spans[index].spanEnd,
        matchStart: spans[index].spanStart,
        rule: "apa",
        section: "detected",
      }),
    ),
    rawText: rawGroup,
    renderIncluded(includedEntries) {
      return `${openingBracket}${includedEntries
        .map((entry) => entry.content)
        .join("; ")}${closingBracket}`;
    },
    start,
  });
}

function findNarrativeAuthor(text, bracketStart) {
  const lineContext = getLinePrefixBeforeIndex(text, bracketStart);
  if (!lineContext) {
    return null;
  }

  const context = lineContext.slice(Math.max(0, lineContext.length - 120));
  const rawTokens = context.split(/\s+/u).filter(Boolean);
  const authorTokens = [];

  for (let index = rawTokens.length - 1; index >= 0; index -= 1) {
    const cleanedToken = cleanAuthorToken(rawTokens[index]);

    if (!cleanedToken) {
      break;
    }

    const isConnector = CONNECTOR_WORDS.has(cleanedToken.toLowerCase());
    const isAuthorToken = AUTHOR_TOKEN_PATTERN.test(cleanedToken);

    if (!authorTokens.length && isConnector) {
      break;
    }

    if (isAuthorToken || (authorTokens.length && isConnector)) {
      authorTokens.unshift(cleanedToken);
      continue;
    }

    break;
  }

  while (
    authorTokens.length &&
    CONNECTOR_WORDS.has(authorTokens[0].toLowerCase())
  ) {
    authorTokens.shift();
  }

  if (!authorTokens.length) {
    return null;
  }

  const authorText = authorTokens.join(" ");
  return isLikelyAuthorText(authorText) ? authorText : null;
}

function classifyNarrativeGroup(text, rawGroup, start) {
  const innerText = rawGroup.slice(1, -1).trim();
  if (!YEAR_PATTERN.test(innerText)) {
    return null;
  }

  const authorText = findNarrativeAuthor(text, start);
  if (!authorText) {
    return null;
  }

  if (
    looksLikeReferenceEntryContext(
      getLinePrefixBeforeIndex(text, start),
      getLineSuffixAfterIndex(text, start + rawGroup.length),
    )
  ) {
    return null;
  }

  const narrativeEntries = extractNarrativeEntries(innerText);
  if (!narrativeEntries.length) {
    return null;
  }

  const openingBracket = rawGroup[0];
  const closingBracket = rawGroup[rawGroup.length - 1];
  const groupId = `detected-apa-narrative:${start}:${rawGroup.length}`;
  const spans = buildEntrySpans(rawGroup, start, narrativeEntries);

  return createGroup({
    emptyReplacement: " ",
    end: start + rawGroup.length,
    entries: narrativeEntries.map((entry, index) =>
      createEntry(groupId, index, {
        content: entry,
        displayText: `${authorText} ${openingBracket}${entry}${closingBracket}`,
        kind: "APA narrative citation",
        matchEnd: spans[index].spanEnd,
        matchStart: spans[index].spanStart,
        rule: "apa",
        section: "detected",
      }),
    ),
    rawText: rawGroup,
    renderIncluded(includedEntries) {
      return `${openingBracket}${includedEntries
        .map((entry) => entry.content)
        .join(", ")}${closingBracket}`;
    },
    start,
  });
}

function classifyYearOnlyGroup(text, rawGroup, start) {
  const innerText = rawGroup.slice(1, -1).trim();
  if (!EXACT_YEAR_PATTERN.test(innerText)) {
    return null;
  }

  if (isReferenceEntryBracketContext(text, start, rawGroup)) {
    return null;
  }

  const groupId = `detected-year-only:${start}:${rawGroup.length}`;
  const spans = buildEntrySpans(rawGroup, start, [innerText]);

  return createGroup({
    emptyReplacement: " ",
    end: start + rawGroup.length,
    entries: [
      createEntry(groupId, 0, {
        content: innerText,
        displayText: rawGroup,
        kind: "Year-only bracket",
        matchEnd: spans[0].spanEnd,
        matchStart: spans[0].spanStart,
        rule: "year-only",
        section: "detected",
      }),
    ],
    rawText: rawGroup,
    renderIncluded(includedEntries) {
      return includedEntries.length ? rawGroup : " ";
    },
    start,
  });
}

function classifySuggestedGroup(text, rawGroup, start) {
  const innerText = rawGroup.slice(1, -1).trim();
  if (!YEAR_PATTERN.test(innerText)) {
    return null;
  }

  if (isReferenceEntryBracketContext(text, start, rawGroup)) {
    return null;
  }

  const groupId = `suggested:${start}:${rawGroup.length}`;

  return createGroup({
    emptyReplacement: " ",
    end: start + rawGroup.length,
    entries: [
      createEntry(groupId, 0, {
        content: rawGroup,
        displayText: rawGroup,
        kind: "Suggested exclusion",
        matchEnd: start + rawGroup.length,
        matchStart: start,
        rule: "suggested",
        section: "suggested",
      }),
    ],
    rawText: rawGroup,
    renderIncluded(includedEntries) {
      return includedEntries.length ? rawGroup : " ";
    },
    start,
  });
}

function isRangeBlocked(start, blockedRanges) {
  return blockedRanges.some((range) => start >= range.start && start < range.end);
}

function findExclusionGroups(text, lines) {
  const groups = [];
  const chicagoGroups = [];

  for (const line of lines) {
    const chicagoGroup = classifyChicagoFootnoteLine(line, text);
    if (!chicagoGroup) {
      continue;
    }

    chicagoGroups.push(chicagoGroup);
    groups.push(chicagoGroup);
  }

  const blockedRanges = chicagoGroups.map((group) => ({
    end: group.end,
    start: group.start,
  }));

  for (const match of text.matchAll(BRACKETED_GROUP_PATTERN)) {
    if (match.index === undefined) {
      continue;
    }

    const start = match.index;
    if (isRangeBlocked(start, blockedRanges)) {
      continue;
    }

    const rawGroup = match[0];
    const classifiers = [
      () => classifyBracketedCitationGroup(rawGroup, start),
      () => classifyNarrativeGroup(text, rawGroup, start),
      () => classifyYearOnlyGroup(text, rawGroup, start),
      () => classifySuggestedGroup(text, rawGroup, start),
    ];

    for (const classify of classifiers) {
      const group = classify();
      if (!group) {
        continue;
      }

      groups.push(group);
      break;
    }
  }

  groups.sort((left, right) => left.start - right.start);
  return groups;
}

function shouldAutoExclude(entry, settings) {
  if (entry.rule === "apa") {
    return settings.excludeApa;
  }

  if (entry.rule === "chicago") {
    return settings.excludeChicago;
  }

  if (entry.rule === "year-only") {
    return settings.excludeYearOnly;
  }

  return false;
}

function resolveEntryState(entry, settings, overrideState) {
  const autoExcluded = shouldAutoExclude(entry, settings);
  const manuallyExcluded = overrideState.manualExcludedIds.has(entry.id);
  const manuallyIncluded = overrideState.manualIncludedIds.has(entry.id);

  if (manuallyIncluded) {
    return {
      ...entry,
      autoExcluded,
      excluded: false,
      exclusionSource: "manual-include",
    };
  }

  if (manuallyExcluded || autoExcluded) {
    return {
      ...entry,
      autoExcluded,
      excluded: true,
      exclusionSource: manuallyExcluded && !autoExcluded ? "manual" : "auto",
    };
  }

  return {
    ...entry,
    autoExcluded,
    excluded: false,
    exclusionSource: "none",
  };
}

function cleanupProcessedText(text) {
  return String(text ?? "")
    .replace(/[ \t]+\n/gu, "\n")
    .replace(/\n[ \t]+/gu, "\n")
    .replace(/\n{3,}/gu, "\n\n")
    .replace(/\s+([,.;:!?])/gu, "$1")
    .replace(/([(\[])\s+/gu, "$1")
    .replace(/\s+([)\]])/gu, "$1")
    .replace(/[ \t]{2,}/gu, " ")
    .trim();
}

function renderProcessedRange(text, rangeStart, rangeEnd, groups) {
  if (rangeEnd <= rangeStart) {
    return "";
  }

  let output = text.slice(rangeStart, rangeEnd);
  const relevantGroups = groups.filter(
    (group) => group.start >= rangeStart && group.end <= rangeEnd,
  );

  for (let index = relevantGroups.length - 1; index >= 0; index -= 1) {
    const group = relevantGroups[index];
    const localStart = group.start - rangeStart;
    const localEnd = group.end - rangeStart;
    const includedEntries = group.entries.filter((entry) => !entry.excluded);

    let replacement = group.rawText;
    if (!includedEntries.length) {
      replacement = group.emptyReplacement;
    } else if (includedEntries.length !== group.entries.length) {
      replacement = group.renderIncluded(includedEntries);
    }

    output = output.slice(0, localStart) + replacement + output.slice(localEnd);
  }

  return cleanupProcessedText(output);
}

function buildInlineExclusionRanges(groups) {
  return groups.flatMap((group) => {
    const excludedEntries = group.entries.filter((entry) => entry.excluded);

    if (!excludedEntries.length) {
      return [];
    }

    if (excludedEntries.length === group.entries.length && /^[([]/u.test(group.rawText.trim())) {
      return [
        {
          end: group.start + group.rawText.length,
          start: group.start,
        },
      ];
    }

    return excludedEntries.map((entry) => ({
      end: entry.matchEnd,
      start: entry.matchStart,
    }));
  });
}

function buildPreviewHighlightRanges(groups, excludedSectionRanges) {
  return [...buildInlineExclusionRanges(groups), ...excludedSectionRanges];
}

function mergeRanges(ranges) {
  if (!ranges.length) {
    return [];
  }

  const sorted = [...ranges]
    .filter((range) => range.end > range.start)
    .sort((left, right) => left.start - right.start);
  const merged = [{ ...sorted[0] }];

  for (let index = 1; index < sorted.length; index += 1) {
    const current = sorted[index];
    const previous = merged[merged.length - 1];

    if (current.start <= previous.end) {
      previous.end = Math.max(previous.end, current.end);
      continue;
    }

    merged.push({ ...current });
  }

  return merged;
}

function buildExclusionAnnotations(ranges) {
  return mergeRanges(ranges).map((range) => ({
    category: "Excluded from word count",
    end: range.end,
    kind: "exclusion",
    start: range.start,
  }));
}

function clipRangesToRange(ranges, rangeStart, rangeEnd) {
  return ranges
    .filter((range) => range.end > rangeStart && range.start < rangeEnd)
    .map((range) => ({
      end: Math.min(range.end, rangeEnd) - rangeStart,
      start: Math.max(range.start, rangeStart) - rangeStart,
    }))
    .filter((range) => range.end > range.start);
}

function clipAnnotationsToRange(annotations, rangeStart, rangeEnd) {
  return annotations
    .filter((annotation) => annotation.end > rangeStart && annotation.start < rangeEnd)
    .map((annotation) => ({
      ...annotation,
      end: Math.min(annotation.end, rangeEnd) - rangeStart,
      start: Math.max(annotation.start, rangeStart) - rangeStart,
    }))
    .filter((annotation) => annotation.end > annotation.start);
}

function renderAnnotatedHtml(text, annotations) {
  const safeText = String(text ?? "");
  const validAnnotations = annotations
    .filter((annotation) => annotation.end > annotation.start)
    .sort((left, right) =>
      left.start === right.start ? right.end - left.end : left.start - right.start,
    );

  if (!validAnnotations.length) {
    return escapeHtml(safeText);
  }

  const boundaries = new Set([0, safeText.length]);
  for (const annotation of validAnnotations) {
    boundaries.add(annotation.start);
    boundaries.add(annotation.end);
  }

  const sortedBoundaries = [...boundaries].sort((left, right) => left - right);
  let cursor = 0;
  let html = "";

  for (let index = 0; index < sortedBoundaries.length - 1; index += 1) {
    const segmentStart = sortedBoundaries[index];
    const segmentEnd = sortedBoundaries[index + 1];

    if (segmentEnd <= segmentStart) {
      continue;
    }

    if (cursor < segmentStart) {
      html += escapeHtml(safeText.slice(cursor, segmentStart));
    }

    const segmentText = safeText.slice(segmentStart, segmentEnd);
    const activeAnnotations = validAnnotations.filter(
      (annotation) =>
        annotation.start <= segmentStart && annotation.end >= segmentEnd,
    );

    if (!activeAnnotations.length) {
      html += escapeHtml(segmentText);
      cursor = segmentEnd;
      continue;
    }

    const classNames = ["text-mark"];
    const categories = [];

    if (activeAnnotations.some((annotation) => annotation.kind === "exclusion")) {
      classNames.push("is-exclusion");
      categories.push("Excluded from word count");
    }

    const confidenceCategories = activeAnnotations
      .filter((annotation) => annotation.kind === "confidence")
      .map((annotation) => annotation.category);

    if (confidenceCategories.length) {
      classNames.push("is-confidence");
      categories.push(...confidenceCategories);
    }

    html += `<mark class="${classNames.join(" ")}" title="${escapeHtml(
      [...new Set(categories)].join(" / "),
    )}">${escapeHtml(segmentText)}</mark>`;
    cursor = segmentEnd;
  }

  if (cursor < safeText.length) {
    html += escapeHtml(safeText.slice(cursor));
  }

  return html;
}

function buildDocumentAnnotations(analysis, settings) {
  const annotations = [];

  if (settings.highlightExclusions) {
    annotations.push(...buildExclusionAnnotations(analysis.previewHighlightRanges));
  }

  if (settings.highlightConfidence) {
    annotations.push(...analysis.confidenceAnnotations);
  }

  return annotations;
}

function buildSectionTextAnnotations(analysis, settings, section) {
  const annotations = [];

  if (settings.highlightExclusions) {
    annotations.push(
      ...buildExclusionAnnotations(
        clipRangesToRange(
          analysis.inlineExclusionRanges,
          section.contentStart,
          section.contentEnd,
        ),
      ),
    );
  }

  if (settings.highlightConfidence) {
    annotations.push(
      ...clipAnnotationsToRange(
        analysis.confidenceAnnotations,
        section.contentStart,
        section.contentEnd,
      ),
    );
  }

  return annotations;
}

function removeLeadingHeadingNumbering(text) {
  return String(text ?? "")
    .replace(/^(?:chapter|section|part)\s+/iu, "")
    .replace(NUMBERED_HEADING_PATTERN, "")
    .replace(/^appendix(?:es)?\s+[a-z0-9ivxlcdm]+\s*[:.-]?\s*/iu, "appendix ")
    .trim();
}

function normaliseHeadingText(text) {
  return normaliseLooseText(
    removeLeadingHeadingNumbering(String(text ?? ""))
      .replace(/\s*[:.-]+\s*$/u, "")
      .trim(),
  );
}

function detectHeadingCategory(originalText) {
  const trimmed = String(originalText ?? "").trim();
  const normalisedText = normaliseHeadingText(trimmed);
  const looksSentenceLike =
    SENTENCE_VERB_PATTERN.test(trimmed) || /[.!?]$/u.test(trimmed);

  if (!normalisedText) {
    return {
      category: "other-uncategorised",
      normalisedText,
      reason: null,
    };
  }

  if (REFERENCE_HEADING_PATTERN.test(normalisedText)) {
    return {
      category: "references",
      normalisedText,
      reason: "reference section pattern",
    };
  }

  if (APPENDIX_HEADING_PATTERN.test(trimmed) || /^appendix\b/iu.test(normalisedText)) {
    return {
      category: "appendices-supplementary",
      normalisedText,
      reason: "appendix pattern",
    };
  }

  const exactCategory = CATEGORY_ALIAS_LOOKUP.get(normalisedText);
  if (exactCategory) {
    return {
      category: exactCategory,
      normalisedText,
      reason: "known heading match",
    };
  }

  for (const aliasEntry of CATEGORY_ALIAS_ENTRIES) {
    if (
      !looksSentenceLike &&
      (
        normalisedText.startsWith(`${aliasEntry.alias} `) ||
        normalisedText.endsWith(` ${aliasEntry.alias}`) ||
        normalisedText.includes(` ${aliasEntry.alias} `)
      )
    ) {
      return {
        category: aliasEntry.category,
        normalisedText,
        reason: "heading alias keyword",
      };
    }
  }

  return {
    category: "other-uncategorised",
    normalisedText,
    reason: null,
  };
}

function looksLikeBullet(trimmed) {
  return /^[*-]\s+/u.test(trimmed) || /^•\s+/u.test(trimmed);
}

function isAllCapsLine(trimmed) {
  const letters = trimmed.replace(/[^\p{L}]/gu, "");
  return Boolean(letters) && letters === letters.toUpperCase();
}

function isTitleCaseLine(trimmed) {
  const words = trimmed
    .split(/\s+/u)
    .map((word) => word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""))
    .filter(Boolean);

  if (!words.length) {
    return false;
  }

  const titleLikeWords = words.filter((word) => {
    const lower = word.toLowerCase();
    if (CONNECTOR_WORDS.has(lower)) {
      return true;
    }

    return word[0] === word[0].toUpperCase();
  });

  return titleLikeWords.length / words.length >= 0.8;
}

function isSentenceCaseShort(trimmed) {
  const words = getWords(trimmed);
  if (!words.length || words.length > 6) {
    return false;
  }

  return words[0][0] === words[0][0].toUpperCase();
}

function containsCitationCue(trimmed) {
  return (
    /\([^)]*(?:19|20)\d{2}[a-z]?[^)]*\)/iu.test(trimmed) ||
    /\bet al\./iu.test(trimmed) ||
    CHICAGO_NOTE_START_PATTERN.test(trimmed)
  );
}

function computeFunctionWordRatio(words) {
  if (!words.length) {
    return 0;
  }

  const functionWordCount = words.filter((word) =>
    FUNCTION_WORDS.has(word.toLowerCase()),
  ).length;

  return functionWordCount / words.length;
}

function pushReason(reasons, reason) {
  if (!reasons.includes(reason)) {
    reasons.push(reason);
  }
}

function scoreHeadingCandidate(line, lines) {
  const trimmed = line.trimmed;
  if (!trimmed) {
    return null;
  }

  const words = getWords(trimmed);
  const wordCount = words.length;
  const categoryInfo = detectHeadingCategory(trimmed);
  let score = 0;
  const reasons = [];

  if (categoryInfo.reason === "known heading match") {
    score += 56;
    pushReason(reasons, "known heading match");
  } else if (categoryInfo.reason === "heading alias keyword") {
    score += 32;
    pushReason(reasons, "heading alias/category keyword");
  } else if (categoryInfo.reason === "reference section pattern") {
    score += 42;
    pushReason(reasons, "reference section pattern");
  } else if (categoryInfo.reason === "appendix pattern") {
    score += 42;
    pushReason(reasons, "appendix pattern");
  }

  if (NUMBERED_HEADING_PATTERN.test(trimmed)) {
    score += 26;
    pushReason(reasons, "numbered heading pattern");
  }

  if (APPENDIX_HEADING_PATTERN.test(trimmed)) {
    score += 18;
    pushReason(reasons, "appendix label");
  }

  if (wordCount <= 12) {
    score += 10;
    pushReason(reasons, "short line");
  }

  if (wordCount <= 6) {
    score += 6;
  }

  if (wordCount > 12) {
    score -= 10;
    pushReason(reasons, "long line");
  }

  if (wordCount > 18) {
    score -= 14;
    pushReason(reasons, "very long line");
  }

  if (!/[.!?]$/u.test(trimmed)) {
    score += 8;
    pushReason(reasons, "no terminal punctuation");
  } else {
    score -= 16;
    pushReason(reasons, "terminal punctuation");
  }

  if (/:\s*$/u.test(trimmed) && wordCount <= 10) {
    score += 8;
    pushReason(reasons, "short heading with colon");
  }

  if (line.prevBlank && line.nextBlank) {
    score += 10;
    pushReason(reasons, "surrounded by blank lines");
  } else if (line.prevBlank || line.nextBlank) {
    score += 4;
    pushReason(reasons, "blank-line spacing");
  }

  const nextLine =
    line.nextNonEmptyIndex === null ? null : lines[line.nextNonEmptyIndex];
  if (nextLine && nextLine.wordCount >= 8 && /[.!?)]$/u.test(nextLine.trimmed)) {
    score += 10;
    pushReason(reasons, "followed by a paragraph");
  }

  if (
    isAllCapsLine(trimmed) ||
    isTitleCaseLine(trimmed) ||
    isSentenceCaseShort(trimmed)
  ) {
    score += 7;
    pushReason(reasons, "heading-like formatting");
  }

  if (looksLikeBullet(trimmed)) {
    score -= 28;
    pushReason(reasons, "bullet-like line");
  }

  if (containsCitationCue(trimmed)) {
    score -= 20;
    pushReason(reasons, "contains citation-like text");
  }

  if ((trimmed.match(/[,;]/gu) ?? []).length >= 2) {
    score -= 10;
    pushReason(reasons, "comma-heavy line");
  }

  const functionWordRatio = computeFunctionWordRatio(words);
  if (functionWordRatio > 0.45 && wordCount >= 6) {
    score -= 14;
    pushReason(reasons, "function-word heavy");
  }

  if (SENTENCE_VERB_PATTERN.test(trimmed) && wordCount >= 4) {
    score -= 18;
    pushReason(reasons, "sentence-like wording");
  }

  return {
    autoCategory: categoryInfo.category,
    charIndex: line.start,
    confidence: clamp(Math.round(score), 0, 100),
    end: line.end,
    fullEnd: line.fullEnd,
    lineId: line.lineId,
    lineNumber: line.lineNumber,
    normalisedText: categoryInfo.normalisedText,
    originalText: trimmed,
    reasons,
    start: line.start,
  };
}

function buildDefaultSection(sectionId, options, sectionState) {
  const defaultIncluded = !AUTO_EXCLUDED_SECTION_CATEGORIES.has(options.category);
  const overrideIncluded = sectionState.includeBySectionId.get(sectionId);

  return {
    ...options,
    defaultIncluded,
    id: sectionId,
    includedInTotal:
      typeof overrideIncluded === "boolean" ? overrideIncluded : defaultIncluded,
  };
}

function resolveHeadingCandidates(lines, threshold, sectionState) {
  const candidates = lines.map((line) => scoreHeadingCandidate(line, lines)).filter(Boolean);
  const validLineIds = new Set(candidates.map((candidate) => candidate.lineId));

  pruneSetToIds(sectionState.forcedHeadingIds, validLineIds);
  pruneSetToIds(sectionState.removedHeadingIds, validLineIds);
  pruneMapToKeys(sectionState.categoryByLineId, validLineIds);

  const resolved = candidates.map((candidate) => {
    const forced = sectionState.forcedHeadingIds.has(candidate.lineId);
    const removed = sectionState.removedHeadingIds.has(candidate.lineId);
    const category =
      sectionState.categoryByLineId.get(candidate.lineId) ?? candidate.autoCategory;
    const reasons = [...candidate.reasons];

    if (forced) {
      pushReason(reasons, "user override: marked as heading");
    }

    if (removed) {
      pushReason(reasons, "user override: removed heading");
    }

    return {
      ...candidate,
      category,
      forced,
      isHeading: !removed && (forced || candidate.confidence >= threshold),
      removed,
      reasons,
    };
  });

  const detectedHeadings = resolved
    .filter((candidate) => candidate.isHeading)
    .sort((left, right) => left.start - right.start);
  const suggestedHeadings = resolved
    .filter(
      (candidate) =>
        !candidate.isHeading && candidate.confidence >= Math.max(28, threshold - 18),
    )
    .sort((left, right) => right.confidence - left.confidence);

  return {
    detectedHeadings,
    suggestedHeadings,
  };
}

function buildSections(text, detectedHeadings, groupsWithState, referenceEntries, sectionState) {
  const sections = [];

  if (!detectedHeadings.length) {
    sections.push(
      buildDefaultSection(
        "section:document",
        {
          category: "other-uncategorised",
          charIndex: 0,
          confidence: 0,
          contentEnd: text.length,
          contentStart: 0,
          headingEnd: 0,
          isImplicit: true,
          lineId: null,
          lineNumber: 1,
          originalText: "Document body",
          reasons: ["No headings detected, so the whole document is treated as one section."],
          start: 0,
        },
        sectionState,
      ),
    );
  } else {
    const firstHeading = detectedHeadings[0];
    const openingText = cleanupProcessedText(text.slice(0, firstHeading.start));

    if (openingText.length > 0) {
      sections.push(
        buildDefaultSection(
          "section:opening",
          {
            category: "other-uncategorised",
            charIndex: 0,
            confidence: 0,
            contentEnd: firstHeading.start,
            contentStart: 0,
            headingEnd: 0,
            isImplicit: true,
            lineId: null,
            lineNumber: 1,
            originalText: "Opening text",
            reasons: ["Text appeared before the first detected heading."],
            start: 0,
          },
          sectionState,
        ),
      );
    }

    for (let index = 0; index < detectedHeadings.length; index += 1) {
      const heading = detectedHeadings[index];
      const nextHeading = detectedHeadings[index + 1];

      sections.push(
        buildDefaultSection(
          `section:${heading.lineId}`,
          {
            category: heading.category,
            charIndex: heading.charIndex,
            confidence: heading.confidence,
            contentEnd: nextHeading ? nextHeading.start : text.length,
            contentStart: heading.fullEnd,
            headingEnd: heading.fullEnd,
            isImplicit: false,
            lineId: heading.lineId,
            lineNumber: heading.lineNumber,
            originalText: heading.originalText,
            reasons: heading.reasons,
            start: heading.start,
          },
          sectionState,
        ),
      );
    }
  }

  const validSectionIds = new Set(sections.map((section) => section.id));
  pruneMapToKeys(sectionState.includeBySectionId, validSectionIds);

  return sections.map((section) => {
    const overrideIncluded = sectionState.includeBySectionId.get(section.id);
    const includedInTotal =
      typeof overrideIncluded === "boolean" ? overrideIncluded : section.defaultIncluded;
    const processedText = renderProcessedRange(
      text,
      section.contentStart,
      section.contentEnd,
      groupsWithState,
    );
    const rawText = cleanupProcessedText(text.slice(section.contentStart, section.contentEnd));
    const wordCount = countWords(processedText);
    const rawWordCount = countWords(rawText);
    const sectionReferenceEntries = referenceEntries.filter(
      (entry) =>
        entry.matchStart >= section.contentStart && entry.matchStart < section.contentEnd,
    );
    const referenceDensity = rawWordCount
      ? (sectionReferenceEntries.length / rawWordCount) * 100
      : 0;

    return {
      ...section,
      characterCount: processedText.length,
      includedInTotal,
      processedText,
      rawCharacterCount: rawText.length,
      rawText,
      rawWordCount,
      referenceDensity,
      referenceEntries: sectionReferenceEntries,
      wordCount,
    };
  });
}

function trimRangeEdges(text, start, end) {
  let trimmedStart = start;
  let trimmedEnd = end;

  while (trimmedStart < trimmedEnd && /\s/u.test(text[trimmedStart])) {
    trimmedStart += 1;
  }

  while (trimmedEnd > trimmedStart && /\s/u.test(text[trimmedEnd - 1])) {
    trimmedEnd -= 1;
  }

  return {
    end: trimmedEnd,
    start: trimmedStart,
  };
}

function buildParagraphs(text, sections) {
  const paragraphs = [];
  let paragraphNumber = 1;

  for (const section of sections) {
    const sectionText = text.slice(section.contentStart, section.contentEnd);
    if (!sectionText.trim()) {
      continue;
    }

    const separatorPattern = /\n\s*\n+/gu;
    let localCursor = 0;
    let sectionParagraphNumber = 1;

    const pushParagraph = (localStart, localEnd) => {
      const trimmed = trimRangeEdges(sectionText, localStart, localEnd);
      if (trimmed.end <= trimmed.start) {
        return;
      }

      const paragraphText = sectionText.slice(trimmed.start, trimmed.end);
      const wordCount = countWords(paragraphText);
      if (!wordCount) {
        return;
      }

      paragraphs.push({
        characterCount: paragraphText.length,
        end: section.contentStart + trimmed.end,
        id: `paragraph:${paragraphNumber}`,
        paragraphNumber,
        sectionCategory: section.category,
        sectionId: section.id,
        sectionIncludedInTotal: section.includedInTotal,
        sectionParagraphNumber,
        sectionTitle: section.originalText,
        start: section.contentStart + trimmed.start,
        text: paragraphText,
        wordCount,
      });

      paragraphNumber += 1;
      sectionParagraphNumber += 1;
    };

    for (const match of sectionText.matchAll(separatorPattern)) {
      if (match.index === undefined) {
        continue;
      }

      pushParagraph(localCursor, match.index);
      localCursor = match.index + match[0].length;
    }

    pushParagraph(localCursor, sectionText.length);
  }

  return paragraphs;
}

function capDirectionalImpact(rawImpact, maxImpact) {
  return maxImpact >= 0
    ? Math.min(rawImpact, maxImpact)
    : Math.max(rawImpact, maxImpact);
}

function collectCategoryMatches(text, paragraphStart, group) {
  const matches = [];
  const occupiedRanges = [];

  for (const term of group.terms) {
    term.pattern.lastIndex = 0;
    let match = term.pattern.exec(text);

    while (match) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      const overlapsExisting = occupiedRanges.some(
        (range) => start < range.end && end > range.start,
      );

      if (!overlapsExisting) {
        occupiedRanges.push({ end, start });
        matches.push({
          category: group.highlightLabel,
          categoryKey: group.key,
          end: paragraphStart + end,
          label: term.label,
          matchedText: match[0],
          start: paragraphStart + start,
          weight: term.weight,
        });
      }

      if (match[0].length === 0) {
        term.pattern.lastIndex += 1;
      }

      match = term.pattern.exec(text);
    }
  }

  return matches.sort((left, right) =>
    left.start === right.start ? left.end - right.end : left.start - right.start,
  );
}

function countMitigationMatches(text) {
  return preparedCausalMitigationPatterns.reduce((count, pattern) => {
    pattern.lastIndex = 0;
    const matches = text.match(pattern);
    return count + (matches ? matches.length : 0);
  }, 0);
}

function buildWordOffsets(text) {
  const offsets = [];
  const pattern = new RegExp(WORD_PATTERN.source, WORD_PATTERN.flags);
  let match = pattern.exec(text);

  while (match) {
    const start = match.index ?? 0;
    offsets.push({
      end: start + match[0].length,
      start,
    });

    if (match[0].length === 0) {
      pattern.lastIndex += 1;
    }

    match = pattern.exec(text);
  }

  return offsets;
}

function getWordIndexAtChar(wordOffsets, charIndex) {
  for (let index = 0; index < wordOffsets.length; index += 1) {
    if (wordOffsets[index].end > charIndex) {
      return index + 1;
    }
  }

  return wordOffsets.length || 1;
}

function buildMatchExcerpt(text, start, end) {
  const radius = 34;
  let snippetStart = Math.max(0, start - radius);
  let snippetEnd = Math.min(text.length, end + radius);

  while (snippetStart > 0 && !/\s/u.test(text[snippetStart - 1])) {
    snippetStart -= 1;
  }

  while (snippetEnd < text.length && !/\s/u.test(text[snippetEnd])) {
    snippetEnd += 1;
  }

  const snippet = text.slice(snippetStart, snippetEnd).replace(/\s+/gu, " ").trim();
  const prefix = snippetStart > 0 ? "..." : "";
  const suffix = snippetEnd < text.length ? "..." : "";
  return `${prefix}${snippet}${suffix}`;
}

function normaliseTrackedCueText(text) {
  return normaliseLooseText(String(text ?? ""))
    .replace(/\b\d+(?:\.\d+)?\b/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function buildTrackedCueOccurrences(paragraph, matches) {
  const wordOffsets = buildWordOffsets(paragraph.text);

  return matches
    .map((match) => {
      const localStart = match.start - paragraph.start;
      const localEnd = match.end - paragraph.start;
      const normalisedText = normaliseTrackedCueText(match.matchedText);
      const lettersOnly = normalisedText.replace(/[^\p{L}]+/gu, "");

      if (lettersOnly.length < confidenceRules.repetition.minimumTrackedLength) {
        return null;
      }

      return {
        category: match.category,
        categoryKey: match.categoryKey,
        excerpt: buildMatchExcerpt(paragraph.text, localStart, localEnd),
        localEnd,
        localStart,
        matchedText: match.matchedText,
        normalisedText,
        start: match.start,
        wordIndex: getWordIndexAtChar(wordOffsets, localStart),
      };
    })
    .filter(Boolean)
    .sort((left, right) =>
      left.wordIndex === right.wordIndex ? left.start - right.start : left.wordIndex - right.wordIndex,
    );
}

function formatWordIndexList(indices) {
  return formatList(indices.map((index) => `word ${formatNumber(index)}`));
}

function buildRepetitionFindingText(finding) {
  if (finding.type === "exact-repeat") {
    return `"${finding.displayText}" repeats ${formatNumber(finding.occurrences.length)} times across ${formatNumber(
      finding.wordSpan,
    )} words at ${formatWordIndexList(
      finding.occurrences.map((occurrence) => occurrence.wordIndex),
    )}.`;
  }

  return `${finding.categoryLabel} cues cluster across ${formatNumber(
    finding.wordSpan,
  )} words at ${formatWordIndexList(
    finding.occurrences.map((occurrence) => occurrence.wordIndex),
  )}, including ${formatList(
    finding.distinctTerms.map((term) => `"${term}"`),
  )}.`;
}

function buildRepetitionFindingExamples(finding) {
  return finding.occurrences
    .slice(0, 3)
    .map((occurrence) => occurrence.excerpt)
    .join(" / ");
}

function getRepetitionLabel(score) {
  if (score <= 20) {
    return "Low repetition";
  }

  if (score <= 40) {
    return "Light repetition";
  }

  if (score <= 60) {
    return "Moderate repetition";
  }

  if (score <= 80) {
    return "High repetition";
  }

  return "Very high repetition";
}

function getRepetitionClassName(score) {
  if (score <= 20) {
    return "is-repetition-low";
  }

  if (score <= 60) {
    return "is-repetition-medium";
  }

  return "is-repetition-high";
}

function analyseParagraphRepetition(paragraph, matches) {
  const trackedOccurrences = buildTrackedCueOccurrences(paragraph, matches);
  const findings = [];
  let score = 0;

  const occurrencesByTerm = new Map();
  for (const occurrence of trackedOccurrences) {
    const bucket = occurrencesByTerm.get(occurrence.normalisedText) ?? [];
    bucket.push(occurrence);
    occurrencesByTerm.set(occurrence.normalisedText, bucket);
  }

  for (const [termKey, occurrences] of occurrencesByTerm) {
    let cluster = [];

    const pushCluster = () => {
      if (cluster.length < 2) {
        cluster = [];
        return;
      }

      const closestGap = cluster.slice(1).reduce(
        (smallestGap, occurrence, index) =>
          Math.min(smallestGap, occurrence.wordIndex - cluster[index].wordIndex),
        Number.POSITIVE_INFINITY,
      );
      const wordSpan = Math.max(
        0,
        cluster[cluster.length - 1].wordIndex - cluster[0].wordIndex,
      );
      const baseScore =
        closestGap <= confidenceRules.repetition.veryCloseWindowWords
          ? confidenceRules.repetition.veryCloseRepeatScore
          : confidenceRules.repetition.exactRepeatScore;
      score +=
        baseScore +
        (cluster.length - 2) * confidenceRules.repetition.exactRepeatClusterBonus;

      findings.push({
        closestGap,
        displayText: cluster[0].matchedText,
        normalisedText: termKey,
        occurrences: [...cluster],
        type: "exact-repeat",
        wordSpan,
      });
      cluster = [];
    };

    for (const occurrence of occurrences) {
      if (!cluster.length) {
        cluster.push(occurrence);
        continue;
      }

      const previous = cluster[cluster.length - 1];
      if (
        occurrence.wordIndex - previous.wordIndex <=
        confidenceRules.repetition.windowWords
      ) {
        cluster.push(occurrence);
        continue;
      }

      pushCluster();
      cluster = [occurrence];
    }

    pushCluster();
  }

  const occurrencesByCategory = new Map();
  for (const occurrence of trackedOccurrences) {
    const bucket = occurrencesByCategory.get(occurrence.categoryKey) ?? [];
    bucket.push(occurrence);
    occurrencesByCategory.set(occurrence.categoryKey, bucket);
  }

  for (const [categoryKey, occurrences] of occurrencesByCategory) {
    let bestCandidate = null;
    let startIndex = 0;

    for (let endIndex = 0; endIndex < occurrences.length; endIndex += 1) {
      while (
        occurrences[endIndex].wordIndex - occurrences[startIndex].wordIndex >
        confidenceRules.repetition.categoryClusterWindowWords
      ) {
        startIndex += 1;
      }

      const windowOccurrences = occurrences.slice(startIndex, endIndex + 1);
      const distinctTerms = [...new Set(
        windowOccurrences.map((occurrence) => occurrence.normalisedText),
      )];

      if (
        windowOccurrences.length < confidenceRules.repetition.categoryClusterMinCount ||
        distinctTerms.length < 2
      ) {
        continue;
      }

      const candidate = {
        categoryKey,
        categoryLabel: windowOccurrences[0].category,
        distinctTerms,
        occurrences: windowOccurrences,
        type: "category-cluster",
        wordSpan:
          windowOccurrences[windowOccurrences.length - 1].wordIndex -
          windowOccurrences[0].wordIndex,
      };

      if (
        !bestCandidate ||
        candidate.occurrences.length > bestCandidate.occurrences.length ||
        (
          candidate.occurrences.length === bestCandidate.occurrences.length &&
          candidate.wordSpan < bestCandidate.wordSpan
        )
      ) {
        bestCandidate = candidate;
      }
    }

    if (bestCandidate) {
      score +=
        confidenceRules.repetition.categoryClusterScore +
        (
          bestCandidate.occurrences.length -
          confidenceRules.repetition.categoryClusterMinCount
        ) *
          confidenceRules.repetition.categoryClusterBonus;
      findings.push(bestCandidate);
    }
  }

  findings.sort((left, right) => left.occurrences[0].start - right.occurrences[0].start);
  score = clamp(Math.round(score), 0, 100);

  return {
    findings,
    label: getRepetitionLabel(score),
    score,
    scoreClassName: getRepetitionClassName(score),
    trackedCount: trackedOccurrences.length,
  };
}

function getConfidenceLabel(score) {
  if (score <= 20) {
    return "Very unconfident";
  }

  if (score <= 40) {
    return "Unconfident";
  }

  if (score <= 60) {
    return "Balanced / cautious";
  }

  if (score <= 80) {
    return "Confident";
  }

  return "Very confident / possibly overconfident";
}

function getConfidenceClassName(score) {
  if (score <= 20) {
    return "is-very-low";
  }

  if (score <= 40) {
    return "is-low";
  }

  if (score <= 60) {
    return "is-balanced";
  }

  if (score <= 80) {
    return "is-high";
  }

  return "is-very-high";
}

function pushStatus(statuses, text, tone) {
  if (!statuses.some((status) => status.text === text)) {
    statuses.push({ text, tone });
  }
}

function buildConfidenceExplanation(result) {
  const positiveBits = [];
  const downsideBits = [];

  if (result.categoryCounts.evidence) {
    positiveBits.push(
      `${formatNumber(result.categoryCounts.evidence)} evidence ${pluralise(
        result.categoryCounts.evidence,
        "cue",
        "cues",
      )}`,
    );
  }

  if (result.citationCount) {
    positiveBits.push(
      `${formatNumber(result.citationCount)} ${pluralise(
        result.citationCount,
        "citation",
        "citations",
      )}`,
    );
  }

  if (result.categoryCounts.balanced) {
    positiveBits.push(
      `${formatNumber(result.categoryCounts.balanced)} balanced evaluation ${pluralise(
        result.categoryCounts.balanced,
        "cue",
        "cues",
      )}`,
    );
  }

  if (result.categoryCounts.certainty) {
    positiveBits.push(
      `${formatNumber(result.categoryCounts.certainty)} strong certainty ${pluralise(
        result.categoryCounts.certainty,
        "term",
        "terms",
      )}`,
    );
  }

  if (result.categoryCounts.hedging) {
    downsideBits.push(
      `moderate hedging (${formatNumber(result.categoryCounts.hedging)} ${pluralise(
        result.categoryCounts.hedging,
        "cue",
        "cues",
      )})`,
    );
  }

  if (result.categoryCounts.vague) {
    const vagueExamples = [...new Set(
      result.matches
        .filter((match) => match.categoryKey === "vague")
        .slice(0, 2)
        .map((match) => `"${match.matchedText}"`),
    )];
    downsideBits.push(
      `vague wording${vagueExamples.length ? ` such as ${formatList(vagueExamples)}` : ""}`,
    );
  }

  if (result.categoryCounts.causal && result.causalMitigationCount === 0) {
    downsideBits.push("causal language without much causal qualification");
  }

  if (result.repetitionFindings.length) {
    const primaryFinding = result.repetitionFindings[0];

    if (primaryFinding.type === "exact-repeat") {
      downsideBits.push(
        `repeated phrasing such as "${primaryFinding.displayText}" used across ${formatNumber(
          primaryFinding.wordSpan,
        )} words`,
      );
    } else {
      downsideBits.push(
        `${primaryFinding.categoryLabel.toLowerCase()} clustered closely together`,
      );
    }
  }

  let explanation = `Score explanation: This paragraph was rated ${formatNumber(
    result.score,
  )}% because `;

  if (positiveBits.length) {
    explanation += `it contains ${formatList(positiveBits)}`;
  } else {
    explanation += "its wording is relatively neutral overall";
  }

  if (downsideBits.length) {
    explanation += `. However, it also includes ${formatList(downsideBits)}`;
  }

  explanation += ".";
  return explanation;
}

function analyseParagraphConfidence(paragraph, referenceEntries) {
  const categoryMatches = preparedConfidenceTerms.map((group) => ({
    group,
    matches: collectCategoryMatches(paragraph.text, paragraph.start, group),
  }));
  const matches = categoryMatches.flatMap((item) => item.matches);
  const repetitionAnalysis = analyseParagraphRepetition(paragraph, matches);
  const citationCount = referenceEntries.filter(
    (entry) =>
      entry.rule === "apa" &&
      entry.matchStart >= paragraph.start &&
      entry.matchStart < paragraph.end,
  ).length;
  const categoryCounts = Object.fromEntries(
    categoryMatches.map((item) => [item.group.key, item.matches.length]),
  );
  const causalMitigationCount = countMitigationMatches(paragraph.text);
  let score = confidenceRules.baseScore;

  for (const { group, matches: groupMatches } of categoryMatches) {
    const rawImpact = groupMatches.reduce((total, match) => total + match.weight, 0);
    const impact = capDirectionalImpact(rawImpact, group.maxImpact);
    score += impact;
  }

  if (citationCount) {
    score += Math.min(
      citationCount * confidenceRules.citationWeight,
      confidenceRules.citationMaxImpact,
    );
  }

  const statuses = [];

  if (paragraph.wordCount <= confidenceRules.veryShortParagraphWordCount) {
    score -= 6;
    pushStatus(statuses, "Low reliability: paragraph is very short", "is-reliability");
  } else if (paragraph.wordCount <= confidenceRules.shortParagraphWordCount) {
    score -= 2;
    pushStatus(statuses, "Short paragraph: score is less reliable", "is-reliability");
  }

  if (paragraph.wordCount >= confidenceRules.veryLongParagraphWordCount) {
    pushStatus(statuses, "Mixed confidence: long paragraph", "is-reliability");
  } else if (paragraph.wordCount >= confidenceRules.longParagraphWordCount) {
    pushStatus(statuses, "Mixed confidence: long paragraph", "is-neutral");
  }

  if (
    categoryCounts.hedging >= confidenceRules.heavyHedgingThreshold &&
    categoryCounts.certainty === 0
  ) {
    pushStatus(statuses, "Overly cautious", "is-cautious");
  }

  if (
    categoryCounts.certainty >= confidenceRules.strongCertaintyThreshold &&
    categoryCounts.hedging === 0
  ) {
    pushStatus(statuses, "Possibly overconfident", "is-overconfident");
  }

  if (
    categoryCounts.causal > 0 &&
    causalMitigationCount === 0 &&
    citationCount === 0 &&
    categoryCounts.evidence <= 1
  ) {
    pushStatus(statuses, "Causal overclaim risk", "is-risk");
  }

  if (categoryCounts.vague >= confidenceRules.vagueThreshold) {
    pushStatus(statuses, "Weak/vague wording detected", "is-vague");
  }

  if (citationCount > 0 || categoryCounts.evidence > 0) {
    pushStatus(statuses, "Evidence-supported", "is-supported");
  }

  if (
    categoryCounts.balanced > 0 &&
    (categoryCounts.evidence > 0 || citationCount > 0) &&
    categoryCounts.hedging > 0
  ) {
    pushStatus(statuses, "Balanced academic tone", "is-balanced");
  }

  if (
    categoryCounts.certainty + categoryCounts.causal >= 3 &&
    citationCount === 0 &&
    categoryCounts.evidence === 0
  ) {
    pushStatus(
      statuses,
      "Strong claims with limited visible evidence support",
      "is-risk",
    );
  }

  if (repetitionAnalysis.score >= confidenceRules.repetition.highThreshold) {
    pushStatus(statuses, "Repetitive phrasing detected", "is-repetition-high");
  } else if (
    repetitionAnalysis.score >= confidenceRules.repetition.mediumThreshold
  ) {
    pushStatus(statuses, "Repeated linking words nearby", "is-repetition-medium");
  }

  score = clamp(Math.round(score), 0, 100);

  return {
    ...paragraph,
    categoryCounts,
    causalMitigationCount,
    citationCount,
    explanation: "",
    label: getConfidenceLabel(score),
    matches,
    repetitionFindings: repetitionAnalysis.findings,
    repetitionLabel: repetitionAnalysis.label,
    repetitionScore: repetitionAnalysis.score,
    repetitionScoreClassName: repetitionAnalysis.scoreClassName,
    repetitionTrackedCount: repetitionAnalysis.trackedCount,
    score,
    scoreClassName: getConfidenceClassName(score),
    statuses,
  };
}

function buildParagraphConfidenceAnalysis(paragraphs, referenceEntries) {
  const analysedParagraphs = paragraphs.map((paragraph) =>
    analyseParagraphConfidence(paragraph, referenceEntries),
  );

  for (const paragraph of analysedParagraphs) {
    paragraph.explanation = buildConfidenceExplanation(paragraph);
  }

  return analysedParagraphs;
}

function buildConfidenceAnnotations(paragraphs) {
  return paragraphs.flatMap((paragraph) =>
    paragraph.matches.map((match) => ({
      category: match.category,
      end: match.end,
      kind: "confidence",
      label: match.label,
      start: match.start,
    })),
  );
}

function buildMissingSectionWarnings(sections, referenceEntries) {
  const categories = new Set(
    sections
      .filter((section) => !section.isImplicit)
      .map((section) => section.category),
  );
  const warnings = [];

  const empiricalSignal = [
    "method-methodology",
    "participants-sample",
    "materials-measures",
    "procedure",
    "results-findings",
    "data-analysis-statistics",
    "discussion",
  ].some((category) => categories.has(category));

  if (empiricalSignal) {
    const requiredCategories = [
      "introduction-background",
      "method-methodology",
      "results-findings",
      "discussion",
      "references",
    ];
    const missing = requiredCategories
      .filter((category) => !categories.has(category))
      .map((category) => CATEGORY_LABEL_BY_ID.get(category));

    if (missing.length) {
      warnings.push(
        `Empirical-report style structure was detected, but ${formatList(
          missing,
        )} ${pluralise(missing.length, "section looks", "sections look")} missing.`,
      );
    }
  }

  if (referenceEntries.length >= 6 && !categories.has("references")) {
    warnings.push(
      "Several citation-like entries were found, but no references section was recognised.",
    );
  }

  if (categories.has("results-findings") && !categories.has("discussion")) {
    warnings.push(
      "A results section was detected without a matching discussion section.",
    );
  }

  return warnings;
}

function analyseDocument(textInput, settingsInput, exclusionOverrideInput, sectionOverrideInput) {
  const text = normaliseInputText(textInput);
  const settings = normaliseSettings(settingsInput);
  const exclusionOverrideState = normaliseExclusionOverrideState(
    exclusionOverrideInput,
  );
  const sectionOverrideState = normaliseSectionOverrideState(sectionOverrideInput);
  const lines = splitLinesWithMeta(text);
  const exclusionGroups = findExclusionGroups(text, lines);
  const validEntryIds = new Set(
    exclusionGroups.flatMap((group) => group.entries.map((entry) => entry.id)),
  );

  pruneSetToIds(exclusionOverrideState.manualExcludedIds, validEntryIds);
  pruneSetToIds(exclusionOverrideState.manualIncludedIds, validEntryIds);

  const entriesById = new Map();
  const groupsWithState = exclusionGroups.map((group) => {
    const resolvedEntries = group.entries.map((entry) => {
      const resolved = resolveEntryState(entry, settings, exclusionOverrideState);
      entriesById.set(resolved.id, resolved);
      return resolved;
    });

    return {
      ...group,
      entries: resolvedEntries,
    };
  });

  const allEntries = groupsWithState.flatMap((group) => group.entries);
  const detectedEntries = allEntries
    .filter((entry) => entry.section === "detected")
    .sort((left, right) => left.matchStart - right.matchStart);
  const suggestedEntries = allEntries
    .filter((entry) => entry.section === "suggested")
    .sort((left, right) => left.matchStart - right.matchStart);
  const excludedEntries = allEntries.filter((entry) => entry.excluded);
  const referenceEntries = allEntries.filter(
    (entry) => entry.rule === "apa" || entry.rule === "chicago",
  );

  const { detectedHeadings, suggestedHeadings } = resolveHeadingCandidates(
    lines,
    sectionOverrideState.threshold,
    sectionOverrideState,
  );
  const sections = buildSections(
    text,
    detectedHeadings,
    groupsWithState,
    referenceEntries,
    sectionOverrideState,
  );

  const countedText = cleanupProcessedText(
    sections
      .filter((section) => section.includedInTotal)
      .map((section) => section.processedText)
      .filter(Boolean)
      .join("\n\n"),
  );

  const excludedSectionRanges = sections
    .filter((section) => !section.includedInTotal && !section.isImplicit)
    .map((section) => ({
      end: section.contentEnd,
      start: section.start,
    }));

  const inlineExclusionRanges = buildInlineExclusionRanges(groupsWithState);
  const previewHighlightRanges = buildPreviewHighlightRanges(
    groupsWithState,
    excludedSectionRanges,
  );
  const paragraphConfidence = buildParagraphConfidenceAnalysis(
    buildParagraphs(text, sections),
    referenceEntries,
  );
  const confidenceAnnotations = buildConfidenceAnnotations(paragraphConfidence);
  const contentsSections = sections.filter(
    (section) => !section.isImplicit || detectedHeadings.length > 0,
  );

  return {
    characterCount: countedText.length,
    citationCount: referenceEntries.length,
    confidenceAnnotations,
    countedText,
    detectedEntries,
    detectedHeadings,
    entriesById,
    excludedEntries,
    excludedSectionRanges,
    inlineExclusionRanges,
    lines,
    missingSectionWarnings: buildMissingSectionWarnings(sections, referenceEntries),
    paragraphConfidence,
    previewHighlightRanges,
    referenceEntries,
    sections,
    settings,
    suggestedEntries,
    suggestedHeadings,
    text,
    totalCharacters: text.length,
    wordCount: countWords(countedText),
    contentsSections,
  };
}

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function buildEntryStatusClass(entry) {
  return entry.excluded ? "is-excluded" : "is-included";
}

function buildEntryStatusLabel(entry) {
  if (entry.excluded) {
    return "Excluded";
  }

  if (entry.section === "suggested") {
    return "Suggested";
  }

  return "Included";
}

function buildEntryActionLabel(entry) {
  return entry.excluded ? "Include back" : "Exclude";
}

function buildEntryHelperText(entry) {
  if (entry.rule === "apa") {
    if (entry.exclusionSource === "manual-include") {
      return "Included back manually even though the APA filter would normally remove it.";
    }

    if (entry.excluded) {
      return "Detected as a strong APA-style citation and currently excluded from the count.";
    }

    return "Detected as a strong APA-style citation. You can still remove or restore it manually.";
  }

  if (entry.rule === "chicago") {
    if (entry.exclusionSource === "manual-include") {
      return "Included back manually even though the Chicago footnote filter would normally remove it.";
    }

    if (entry.excluded) {
      return "Detected as a Chicago-style note line and currently excluded from the count.";
    }

    return "Detected as a likely Chicago-style note line. You can exclude it when needed.";
  }

  if (entry.rule === "year-only") {
    if (entry.exclusionSource === "manual-include") {
      return "Included back manually even though the year-only bracket setting would normally remove it.";
    }

    if (entry.excluded) {
      return "This bracket only contains a 4-digit year and is currently excluded.";
    }

    return "This bracket only contains a 4-digit year. It is listed separately so you can decide whether to remove it.";
  }

  if (entry.excluded) {
    return "Contains a year and looks suspicious, but it did not fully match the stricter rules so it was excluded manually.";
  }

  return "Contains a year and formatting clues, but it did not fully match the stricter rules so it is only suggested.";
}

function renderEntryList(container, entries, emptyMessage) {
  clearChildren(container);

  if (!entries.length) {
    const item = document.createElement("li");
    item.className = "item-card is-suggested";

    const text = document.createElement("p");
    text.className = "item-helper";
    text.textContent = emptyMessage;

    item.append(text);
    container.append(item);
    return;
  }

  for (const entry of entries) {
    const item = document.createElement("li");
    item.className = `item-card${entry.excluded ? " is-excluded" : ""}${
      entry.section === "suggested" ? " is-suggested" : ""
    }`;

    const head = document.createElement("div");
    head.className = "item-head";

    const kind = document.createElement("span");
    kind.className = "item-pill";
    kind.textContent = entry.kind;

    const status = document.createElement("span");
    status.className = `status-pill ${buildEntryStatusClass(entry)}`;
    status.textContent = buildEntryStatusLabel(entry);

    head.append(kind, status);

    const text = document.createElement("p");
    text.className = "item-text";
    text.textContent = entry.displayText;

    const helper = document.createElement("p");
    helper.className = "item-helper";
    helper.textContent = buildEntryHelperText(entry);

    const button = document.createElement("button");
    button.className = `item-action${entry.excluded ? " is-secondary" : ""}`;
    button.type = "button";
    button.dataset.entryId = entry.id;
    button.textContent = buildEntryActionLabel(entry);

    item.append(head, text, helper, button);
    container.append(item);
  }
}

function createCategorySelect(selectedCategory, lineId) {
  const select = document.createElement("select");
  select.dataset.lineId = lineId;
  select.dataset.sectionCategory = "true";

  for (const option of CATEGORY_OPTIONS) {
    const optionElement = document.createElement("option");
    optionElement.value = option.id;
    optionElement.textContent = option.label;
    optionElement.selected = option.id === selectedCategory;
    select.append(optionElement);
  }

  return select;
}

function renderDetectedSections(container, sections) {
  clearChildren(container);

  const visibleSections = sections.filter(
    (section) => !section.isImplicit || section.originalText === "Opening text",
  );

  if (!visibleSections.length) {
    const item = document.createElement("li");
    item.className = "section-card is-suggested";

    const text = document.createElement("p");
    text.className = "section-reasons";
    text.textContent = "No headings were detected yet.";

    item.append(text);
    container.append(item);
    return;
  }

  for (const section of visibleSections) {
    const item = document.createElement("li");
    item.className = `section-card${section.includedInTotal ? "" : " is-excluded"}`;

    const top = document.createElement("div");
    top.className = "section-heading-top";

    const titleBlock = document.createElement("div");
    titleBlock.className = "section-row";

    const title = document.createElement("p");
    title.className = "section-text";
    title.innerHTML = `<strong>${escapeHtml(section.originalText)}</strong>`;

    const meta = document.createElement("div");
    meta.className = "section-meta";

    const categoryChip = document.createElement("span");
    categoryChip.className = "section-chip";
    categoryChip.textContent = CATEGORY_LABEL_BY_ID.get(section.category);

    const status = document.createElement("span");
    status.className = `status-pill ${section.includedInTotal ? "is-included" : "is-excluded"}`;
    status.textContent = section.includedInTotal ? "Included in total" : "Excluded from total";

    meta.append(categoryChip, status);

    if (section.isImplicit) {
      const implicitChip = document.createElement("span");
      implicitChip.className = "section-chip";
      implicitChip.textContent = "Implicit";
      meta.append(implicitChip);
    }

    titleBlock.append(title, meta);
    top.append(titleBlock);

    const metrics = document.createElement("p");
    metrics.className = "section-reasons";
    metrics.textContent = `Line ${section.lineNumber} · Character ${formatNumber(
      section.charIndex,
    )} · Confidence ${formatNumber(section.confidence)}% · Body words ${formatNumber(
      section.wordCount,
    )} · ${formatNumber(section.referenceEntries.length)} ${pluralise(
      section.referenceEntries.length,
      "citation",
      "citations",
    )} · ${formatDecimal(section.referenceDensity)} per 100 words`;

    const reasons = document.createElement("p");
    reasons.className = "section-reasons";
    reasons.textContent = `Reasons: ${section.reasons.join(" · ")}`;

    item.append(top, metrics, reasons);

    if (!section.isImplicit && section.lineId) {
      item.append(createCategorySelect(section.category, section.lineId));
    }

    const actions = document.createElement("div");
    actions.className = "section-actions";

    const includeButton = document.createElement("button");
    includeButton.className = `section-action${
      section.includedInTotal ? " is-secondary" : ""
    }`;
    includeButton.type = "button";
    includeButton.dataset.sectionAction = "toggle-include";
    includeButton.dataset.sectionId = section.id;
    includeButton.textContent = section.includedInTotal
      ? "Exclude from total"
      : "Include in total";
    actions.append(includeButton);

    if (!section.isImplicit && section.lineId) {
      const removeButton = document.createElement("button");
      removeButton.className = "section-action is-danger";
      removeButton.type = "button";
      removeButton.dataset.sectionAction = "remove-heading";
      removeButton.dataset.lineId = section.lineId;
      removeButton.textContent = "Remove heading detection";
      actions.append(removeButton);
    }

    item.append(actions);
    container.append(item);
  }
}

function renderHeadingSuggestions(container, suggestions) {
  clearChildren(container);

  if (!suggestions.length) {
    const item = document.createElement("li");
    item.className = "section-card is-suggested";

    const text = document.createElement("p");
    text.className = "section-reasons";
    text.textContent = "No heading suggestions yet.";

    item.append(text);
    container.append(item);
    return;
  }

  for (const candidate of suggestions) {
    const item = document.createElement("li");
    item.className = "section-card is-suggested";

    const title = document.createElement("p");
    title.className = "section-text";
    title.innerHTML = `<strong>${escapeHtml(candidate.originalText)}</strong>`;

    const meta = document.createElement("p");
    meta.className = "section-reasons";
    meta.textContent = `Line ${candidate.lineNumber} · Character ${formatNumber(
      candidate.charIndex,
    )} · Confidence ${formatNumber(candidate.confidence)}% · Suggested category ${
      CATEGORY_LABEL_BY_ID.get(candidate.category)
    }`;

    const reasons = document.createElement("p");
    reasons.className = "section-reasons";
    reasons.textContent = `Reasons: ${candidate.reasons.join(" · ")}`;

    const actions = document.createElement("div");
    actions.className = "section-actions";

    const button = document.createElement("button");
    button.className = "section-action";
    button.type = "button";
    button.dataset.sectionAction = "mark-heading";
    button.dataset.lineId = candidate.lineId;
    button.textContent = candidate.removed ? "Restore as heading" : "Mark as heading";
    actions.append(button);

    item.append(title, meta, reasons, actions);
    container.append(item);
  }
}

function renderMissingWarnings(container, warnings) {
  clearChildren(container);

  for (const warning of warnings) {
    const item = document.createElement("li");
    item.className = "warning-item";
    item.textContent = warning;
    container.append(item);
  }
}

function renderParagraphConfidenceList(container, paragraphs) {
  clearChildren(container);

  if (!paragraphs.length) {
    const item = document.createElement("li");
    item.className = "confidence-item is-empty";

    const text = document.createElement("p");
    text.className = "confidence-note-text";
    text.textContent = "Paste some text to analyse paragraph confidence.";

    item.append(text);
    container.append(item);
    return;
  }

  for (const paragraph of paragraphs) {
    const item = document.createElement("li");
    item.className = "confidence-item";

    const head = document.createElement("div");
    head.className = "confidence-item-head";

    const titleBlock = document.createElement("div");
    titleBlock.className = "confidence-title-block";

    const title = document.createElement("p");
    title.className = "confidence-title";
    title.innerHTML = `<strong>Paragraph ${formatNumber(
      paragraph.paragraphNumber,
    )}</strong>`;

    const meta = document.createElement("p");
    meta.className = "confidence-note-text";
    meta.textContent = `${CATEGORY_LABEL_BY_ID.get(
      paragraph.sectionCategory,
    )} · ${paragraph.sectionTitle} · ${formatNumber(paragraph.wordCount)} words`;

    titleBlock.append(title, meta);

    const score = document.createElement("span");
    score.className = `confidence-score ${paragraph.scoreClassName}`;
    score.textContent = `Confidence: ${formatNumber(paragraph.score)}% · ${paragraph.label}`;

    head.append(titleBlock, score);

    const metrics = document.createElement("div");
    metrics.className = "confidence-meta";

    const repetitionScore = document.createElement("span");
    repetitionScore.className = `confidence-score ${paragraph.repetitionScoreClassName}`;
    repetitionScore.textContent = `Repetitiveness: ${formatNumber(
      paragraph.repetitionScore,
    )}% · ${paragraph.repetitionLabel}`;
    metrics.append(repetitionScore);

    const badges = document.createElement("div");
    badges.className = "confidence-badges";

    if (paragraph.statuses.length) {
      for (const status of paragraph.statuses) {
        const badge = document.createElement("span");
        badge.className = `confidence-badge ${status.tone}`;
        badge.textContent = status.text;
        badges.append(badge);
      }
    } else {
      const badge = document.createElement("span");
      badge.className = "confidence-badge is-neutral";
      badge.textContent = "No special warnings";
      badges.append(badge);
    }

    const explanation = document.createElement("p");
    explanation.className = "confidence-explanation";
    explanation.textContent = paragraph.explanation;

    const termsText = document.createElement("p");
    termsText.className = "confidence-terms-text";
    termsText.textContent = "Detected confidence-affecting terms and phrases:";

    const terms = document.createElement("div");
    terms.className = "confidence-term-list";
    renderConfidenceTerms(terms, paragraph.matches);

    const repetitionBlock = document.createElement("div");
    repetitionBlock.className = "confidence-item-body";
    renderParagraphRepetitionDetails(repetitionBlock, paragraph);

    item.append(head, metrics, badges, explanation, repetitionBlock, termsText, terms);
    container.append(item);
  }
}

function renderContentsList(container, sections, selectedSectionId) {
  clearChildren(container);

  if (!sections.length) {
    const item = document.createElement("li");
    item.className = "warning-item";
    item.textContent = "No detected sections are available for the contents page.";
    container.append(item);
    return;
  }

  for (const section of sections) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.className = `contents-item-button${
      section.id === selectedSectionId ? " is-active" : ""
    }`;
    button.type = "button";
    button.dataset.contentsSectionId = section.id;

    const title = document.createElement("p");
    title.className = "contents-item-text";
    title.innerHTML = `<strong>${escapeHtml(section.originalText)}</strong>`;

    const meta = document.createElement("p");
    meta.className = "contents-item-meta";
    meta.textContent = `${CATEGORY_LABEL_BY_ID.get(section.category)} · ${formatNumber(
      section.wordCount,
    )} words · ${formatNumber(section.characterCount)} characters · ${formatDecimal(
      section.referenceDensity,
    )} refs per 100 words`;

    button.append(title, meta);
    item.append(button);
    container.append(item);
  }
}

function updateContentsDetail(section, elements) {
  const {
    category,
    confidence,
    characters,
    detailBody,
    detailEmpty,
    detailMeta,
    detailPreview,
    detailReasons,
    detailStatus,
    detailTitle,
    density,
    previewHtml,
    referenceCount,
    words,
  } = elements;

  if (!section) {
    detailBody.hidden = true;
    detailEmpty.hidden = false;
    return;
  }

  detailBody.hidden = false;
  detailEmpty.hidden = true;
  category.textContent = CATEGORY_LABEL_BY_ID.get(section.category);
  detailTitle.textContent = section.originalText;
  detailStatus.className = `status-pill ${
    section.includedInTotal ? "is-included" : "is-excluded"
  }`;
  detailStatus.textContent = section.includedInTotal
    ? "Included in total"
    : "Excluded from total";
  words.textContent = formatNumber(section.wordCount);
  characters.textContent = formatNumber(section.characterCount);
  referenceCount.textContent = formatNumber(section.referenceEntries.length);
  density.textContent = formatDecimal(section.referenceDensity);
  confidence.textContent = `${formatNumber(section.confidence)}%`;
  detailMeta.textContent = `Line ${section.lineNumber} · Character ${formatNumber(
    section.charIndex,
  )}`;
  detailReasons.textContent = `Reasons: ${section.reasons.join(" · ")}`;
  detailPreview.innerHTML =
    typeof previewHtml === "string"
      ? previewHtml
      : escapeHtml(section.rawText || "No body text was found under this section heading.");
}

function buildCountMode(settings, analysis) {
  const activeModes = [];

  if (settings.excludeApa) {
    activeModes.push("APA-style citations");
  }

  if (settings.excludeChicago) {
    activeModes.push("Chicago footnotes");
  }

  if (settings.excludeYearOnly) {
    activeModes.push("year-only brackets");
  }

  const excludedSectionCount = analysis.sections.filter(
    (section) => !section.includedInTotal,
  ).length;

  if (!activeModes.length && excludedSectionCount === 0) {
    return "Counting everything except section headings.";
  }

  if (excludedSectionCount > 0) {
    activeModes.push(
      `${formatNumber(excludedSectionCount)} excluded ${pluralise(
        excludedSectionCount,
        "section",
        "sections",
      )}`,
    );
  }

  return `Counts are excluding ${formatList(activeModes)}.`;
}

function buildPreviewSummary(hasText, analysis, settings) {
  if (!hasText) {
    return "No citations or sections detected yet.";
  }

  const excludedSectionCount = analysis.sections.filter(
    (section) => !section.includedInTotal,
  ).length;
  const confidenceCueCount = analysis.confidenceAnnotations.length;

  if (settings.highlightExclusions || settings.highlightConfidence) {
    const highlightBits = [];

    if (settings.highlightExclusions) {
      highlightBits.push(
        `${formatNumber(analysis.excludedEntries.length)} inline ${pluralise(
          analysis.excludedEntries.length,
          "exclusion",
          "exclusions",
        )} in red`,
      );
    }

    if (settings.highlightConfidence) {
      highlightBits.push(
        `${formatNumber(confidenceCueCount)} confidence ${pluralise(
          confidenceCueCount,
          "cue",
          "cues",
        )} in blue`,
      );
    }

    return `${formatList(highlightBits)} shown in the preview. ${formatNumber(
      excludedSectionCount,
    )} ${pluralise(
      excludedSectionCount,
      "section is",
      "sections are",
    )} also outside the assignment total.`;
  }

  return `${formatNumber(analysis.excludedEntries.length)} inline ${pluralise(
    analysis.excludedEntries.length,
    "item is",
    "items are",
  )} excluded, and ${formatNumber(excludedSectionCount)} ${pluralise(
    excludedSectionCount,
    "section is",
    "sections are",
  )} outside the assignment count.`;
}

function buildConfidenceSummary(analysis) {
  if (!analysis.paragraphConfidence.length) {
    return "Paste some text to analyse paragraph confidence.";
  }

  const averageScore = Math.round(
    analysis.paragraphConfidence.reduce((sum, paragraph) => sum + paragraph.score, 0) /
      analysis.paragraphConfidence.length,
  );
  const averageRepetition = Math.round(
    analysis.paragraphConfidence.reduce(
      (sum, paragraph) => sum + paragraph.repetitionScore,
      0,
    ) / analysis.paragraphConfidence.length,
  );
  const repetitiveParagraphCount = analysis.paragraphConfidence.filter(
    (paragraph) =>
      paragraph.repetitionScore >= confidenceRules.repetition.mediumThreshold,
  ).length;

  return `${formatNumber(analysis.paragraphConfidence.length)} ${pluralise(
    analysis.paragraphConfidence.length,
    "paragraph",
    "paragraphs",
  )} analysed. Average confidence ${formatNumber(
    averageScore,
  )}%. Average repetitiveness ${formatNumber(averageRepetition)}%. ${formatNumber(
    repetitiveParagraphCount,
  )} ${pluralise(
    repetitiveParagraphCount,
    "paragraph is",
    "paragraphs are",
  )} flagged for nearby repeated cue phrasing.`;
}

function buildRepetitionSummary(paragraph) {
  if (!paragraph.repetitionFindings.length) {
    return "Repetition check: no nearby repetition of tracked cue terms was detected.";
  }

  return `Repetition check: ${formatNumber(paragraph.repetitionFindings.length)} ${pluralise(
    paragraph.repetitionFindings.length,
    "repetition pattern was",
    "repetition patterns were",
  )} found across ${formatNumber(paragraph.repetitionTrackedCount)} tracked cue ${pluralise(
    paragraph.repetitionTrackedCount,
    "match",
    "matches",
  )}.`;
}

function buildRepetitionTitle(finding) {
  if (finding.type === "exact-repeat") {
    return `Repeated phrase: ${finding.displayText}`;
  }

  return `Cue cluster: ${finding.categoryLabel}`;
}

function buildRepetitionExamplesLabel(finding) {
  if (finding.type === "exact-repeat") {
    return "Examples";
  }

  return "Nearby excerpts";
}

function buildConfidenceTermLabel(match) {
  return `${match.category}: ${match.matchedText}`;
}

function buildUniqueConfidenceTerms(matches) {
  const uniqueTerms = [];
  const seen = new Set();

  for (const match of matches) {
    const key = `${match.category}|${match.matchedText.toLowerCase()}`;
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    uniqueTerms.push(match);
  }

  return uniqueTerms;
}

function renderParagraphRepetitionDetails(container, paragraph) {
  const summary = document.createElement("p");
  summary.className = "confidence-note-text";
  summary.textContent = buildRepetitionSummary(paragraph);
  container.append(summary);

  if (!paragraph.repetitionFindings.length) {
    return;
  }

  const list = document.createElement("ul");
  list.className = "confidence-repetition-list";

  for (const finding of paragraph.repetitionFindings) {
    const item = document.createElement("li");
    item.className = "confidence-repetition-item";

    const title = document.createElement("p");
    title.className = "confidence-terms-text";
    title.innerHTML = `<strong>${escapeHtml(buildRepetitionTitle(finding))}</strong>`;

    const details = document.createElement("p");
    details.className = "confidence-note-text";
    details.textContent = buildRepetitionFindingText(finding);

    const examples = document.createElement("p");
    examples.className = "confidence-note-text";
    examples.textContent = `${buildRepetitionExamplesLabel(finding)}: ${buildRepetitionFindingExamples(
      finding,
    )}`;

    item.append(title, details, examples);
    list.append(item);
  }

  container.append(list);
}

function renderConfidenceTerms(container, matches) {
  const uniqueTerms = buildUniqueConfidenceTerms(matches);

  if (!uniqueTerms.length) {
    const fallback = document.createElement("span");
    fallback.className = "confidence-badge is-neutral";
    fallback.textContent =
      "No strong lexical cues were detected beyond the paragraph structure.";
    container.append(fallback);
    return;
  }

  for (const match of uniqueTerms) {
    const term = document.createElement("span");
    term.className = "confidence-term";
    term.innerHTML = `<strong>${escapeHtml(match.category)}</strong> ${escapeHtml(
      match.matchedText,
    )}`;
    term.title = buildConfidenceTermLabel(match);
    container.append(term);
  }
}

function buildReviewSummary(analysis) {
  if (!analysis.detectedEntries.length && !analysis.suggestedEntries.length) {
    return "No exclusions found yet.";
  }

  const suggestionCount = analysis.suggestedEntries.filter((entry) => !entry.excluded).length;
  return `${formatNumber(analysis.excludedEntries.length)} ${pluralise(
    analysis.excludedEntries.length,
    "item is",
    "items are",
  )} excluded right now, and ${formatNumber(suggestionCount)} ${pluralise(
    suggestionCount,
    "suggestion is",
    "suggestions are",
  )} waiting for review.`;
}

function buildDetectedSummary(analysis) {
  if (!analysis.detectedEntries.length) {
    return "No definite exclusions detected yet.";
  }

  const apaCount = analysis.detectedEntries.filter((entry) => entry.rule === "apa").length;
  const chicagoCount = analysis.detectedEntries.filter(
    (entry) => entry.rule === "chicago",
  ).length;
  const yearOnlyCount = analysis.detectedEntries.filter(
    (entry) => entry.rule === "year-only",
  ).length;

  return `${formatNumber(apaCount)} APA ${pluralise(
    apaCount,
    "match",
    "matches",
  )}, ${formatNumber(chicagoCount)} Chicago ${pluralise(
    chicagoCount,
    "match",
    "matches",
  )}, and ${formatNumber(yearOnlyCount)} year-only ${pluralise(
    yearOnlyCount,
    "bracket",
    "brackets",
  )} detected.`;
}

function buildSuggestedSummary(analysis) {
  if (!analysis.suggestedEntries.length) {
    return "Nothing suggested yet.";
  }

  const availableCount = analysis.suggestedEntries.filter((entry) => !entry.excluded).length;
  return `${formatNumber(availableCount)} ${pluralise(
    availableCount,
    "ambiguous item looks",
    "ambiguous items look",
  )} worth checking.`;
}

function buildSectionsSummary(analysis) {
  const explicitHeadings = analysis.detectedHeadings.length;
  if (!explicitHeadings) {
    return "Paste some text to detect headings.";
  }

  const excludedSections = analysis.sections.filter(
    (section) => !section.includedInTotal,
  ).length;

  return `${formatNumber(explicitHeadings)} ${pluralise(
    explicitHeadings,
    "heading was",
    "headings were",
  )} detected. ${formatNumber(excludedSections)} ${pluralise(
    excludedSections,
    "section is",
    "sections are",
  )} excluded from the total word count.`;
}

function buildDetectedHeadingsSummary(analysis) {
  if (!analysis.detectedHeadings.length) {
    return "No headings detected yet.";
  }

  return `${formatNumber(analysis.detectedHeadings.length)} ${pluralise(
    analysis.detectedHeadings.length,
    "heading is",
    "headings are",
  )} being used to structure the document.`;
}

function buildSuggestedHeadingsSummary(analysis) {
  if (!analysis.suggestedHeadings.length) {
    return "No heading suggestions yet.";
  }

  return `${formatNumber(analysis.suggestedHeadings.length)} ${pluralise(
    analysis.suggestedHeadings.length,
    "line looks",
    "lines look",
  )} close to the current heading threshold.`;
}

function buildContentsSummary(analysis) {
  if (!analysis.detectedHeadings.length) {
    return "No detected headings are available for the contents page yet.";
  }

  return "Click a section to see its word count, characters, citation density, and full extracted text.";
}

function toggleEntry(entry, overrideState) {
  if (entry.excluded) {
    overrideState.manualExcludedIds.delete(entry.id);

    if (entry.autoExcluded) {
      overrideState.manualIncludedIds.add(entry.id);
    } else {
      overrideState.manualIncludedIds.delete(entry.id);
    }

    return;
  }

  overrideState.manualIncludedIds.delete(entry.id);
  if (!entry.autoExcluded) {
    overrideState.manualExcludedIds.add(entry.id);
  }
}

function initialiseCounter() {
  const mainView = document.querySelector("#main-view");
  const textInput = document.querySelector("#source-text");
  const excludeApaToggle = document.querySelector("#exclude-apa");
  const excludeChicagoToggle = document.querySelector("#exclude-chicago");
  const excludeYearOnlyToggle = document.querySelector("#exclude-year-only");
  const highlightExclusionsToggle = document.querySelector("#highlight-exclusions");
  const highlightConfidenceToggle = document.querySelector("#highlight-confidence");
  const clearButton = document.querySelector("#clear-text");
  const contentsToggle = document.querySelector("#contents-toggle");
  const contentsView = document.querySelector("#contents-view");
  const contentsBack = document.querySelector("#contents-back");
  const headingThreshold = document.querySelector("#heading-threshold");
  const headingThresholdValue = document.querySelector("#heading-threshold-value");
  const wordCount = document.querySelector("#word-count");
  const characterCount = document.querySelector("#character-count");
  const citationCount = document.querySelector("#citation-count");
  const citationCountNote = document.querySelector("#citation-count-note");
  const reviewPanel = document.querySelector(".review-panel");
  const reviewSummary = document.querySelector("#review-summary");
  const detectedSummary = document.querySelector("#detected-summary");
  const suggestedSummary = document.querySelector("#suggested-summary");
  const detectedList = document.querySelector("#detected-list");
  const suggestedList = document.querySelector("#suggested-list");
  const countedPreview = document.querySelector("#counted-preview");
  const countMode = document.querySelector("#count-mode");
  const citationSummary = document.querySelector("#citation-summary");
  const confidenceSummary = document.querySelector("#confidence-summary");
  const confidenceList = document.querySelector("#confidence-list");
  const sectionsSummary = document.querySelector("#sections-summary");
  const detectedHeadingsSummary = document.querySelector(
    "#detected-headings-summary",
  );
  const suggestedHeadingsSummary = document.querySelector(
    "#suggested-headings-summary",
  );
  const detectedHeadingsList = document.querySelector("#detected-headings-list");
  const suggestedHeadingsList = document.querySelector("#suggested-headings-list");
  const missingSectionsCard = document.querySelector("#missing-sections-card");
  const missingSectionsList = document.querySelector("#missing-sections-list");
  const contentsSummary = document.querySelector("#contents-summary");
  const contentsList = document.querySelector("#contents-list");
  const contentsDetailEmpty = document.querySelector("#contents-detail-empty");
  const contentsDetailBody = document.querySelector("#contents-detail-body");
  const contentsDetailCategory = document.querySelector("#contents-detail-category");
  const contentsDetailTitle = document.querySelector("#contents-detail-title");
  const contentsDetailStatus = document.querySelector("#contents-detail-status");
  const contentsDetailWords = document.querySelector("#contents-detail-words");
  const contentsDetailCharacters = document.querySelector(
    "#contents-detail-characters",
  );
  const contentsDetailCitations = document.querySelector(
    "#contents-detail-citations",
  );
  const contentsDetailDensity = document.querySelector("#contents-detail-density");
  const contentsDetailConfidence = document.querySelector(
    "#contents-detail-confidence",
  );
  const contentsDetailMeta = document.querySelector("#contents-detail-meta");
  const contentsDetailReasons = document.querySelector("#contents-detail-reasons");
  const contentsDetailPreview = document.querySelector("#contents-detail-preview");

  if (
    !mainView ||
    !textInput ||
    !excludeApaToggle ||
    !excludeChicagoToggle ||
    !excludeYearOnlyToggle ||
    !highlightExclusionsToggle ||
    !highlightConfidenceToggle ||
    !clearButton ||
    !contentsToggle ||
    !contentsView ||
    !contentsBack ||
    !headingThreshold ||
    !headingThresholdValue ||
    !wordCount ||
    !characterCount ||
    !citationCount ||
    !citationCountNote ||
    !reviewPanel ||
    !reviewSummary ||
    !detectedSummary ||
    !suggestedSummary ||
    !detectedList ||
    !suggestedList ||
    !countedPreview ||
    !countMode ||
    !citationSummary ||
    !confidenceSummary ||
    !confidenceList ||
    !sectionsSummary ||
    !detectedHeadingsSummary ||
    !suggestedHeadingsSummary ||
    !detectedHeadingsList ||
    !suggestedHeadingsList ||
    !missingSectionsCard ||
    !missingSectionsList ||
    !contentsSummary ||
    !contentsList ||
    !contentsDetailEmpty ||
    !contentsDetailBody ||
    !contentsDetailCategory ||
    !contentsDetailTitle ||
    !contentsDetailStatus ||
    !contentsDetailWords ||
    !contentsDetailCharacters ||
    !contentsDetailCitations ||
    !contentsDetailDensity ||
    !contentsDetailConfidence ||
    !contentsDetailMeta ||
    !contentsDetailReasons ||
    !contentsDetailPreview
  ) {
    return;
  }

  const exclusionOverrideState = createExclusionOverrideState();
  const sectionOverrideState = createSectionOverrideState();
  let contentsViewOpen = false;
  let selectedSectionId = null;
  let currentAnalysis = analyseDocument(
    "",
    {
      excludeApa: excludeApaToggle.checked,
      excludeChicago: excludeChicagoToggle.checked,
      excludeYearOnly: excludeYearOnlyToggle.checked,
      highlightConfidence: highlightConfidenceToggle.checked,
      highlightExclusions: highlightExclusionsToggle.checked,
    },
    exclusionOverrideState,
    sectionOverrideState,
  );

  const render = () => {
    sectionOverrideState.threshold = Number(headingThreshold.value);
    headingThresholdValue.textContent = headingThreshold.value;

    const settings = {
      excludeApa: excludeApaToggle.checked,
      excludeChicago: excludeChicagoToggle.checked,
      excludeYearOnly: excludeYearOnlyToggle.checked,
      highlightConfidence: highlightConfidenceToggle.checked,
      highlightExclusions: highlightExclusionsToggle.checked,
    };

    currentAnalysis = analyseDocument(
      textInput.value,
      settings,
      exclusionOverrideState,
      sectionOverrideState,
    );

    const hasText = currentAnalysis.text.trim().length > 0;
    const availableContentsSections = currentAnalysis.contentsSections.filter(
      (section) => !section.isImplicit || currentAnalysis.detectedHeadings.length > 0,
    );

    if (
      !availableContentsSections.some((section) => section.id === selectedSectionId)
    ) {
      selectedSectionId = availableContentsSections.length
        ? availableContentsSections[0].id
        : null;
    }

    if (!currentAnalysis.detectedHeadings.length) {
      contentsViewOpen = false;
    }

    wordCount.textContent = formatNumber(currentAnalysis.wordCount);
    characterCount.textContent = formatNumber(currentAnalysis.characterCount);
    citationCount.textContent = formatNumber(currentAnalysis.citationCount);
    citationCountNote.textContent = currentAnalysis.citationCount
      ? `${formatNumber(currentAnalysis.citationCount)} APA or Chicago ${pluralise(
          currentAnalysis.citationCount,
          "match",
          "matches",
        )}`
      : "APA or Chicago-style matches";

    countMode.textContent = buildCountMode(settings, currentAnalysis);

    if (!hasText) {
      countedPreview.textContent = "Paste some text to see the live preview.";
      countedPreview.classList.add("is-empty");
    } else if (settings.highlightExclusions || settings.highlightConfidence) {
      countedPreview.innerHTML = renderAnnotatedHtml(
        currentAnalysis.text,
        buildDocumentAnnotations(currentAnalysis, settings),
      );
      countedPreview.classList.remove("is-empty");
    } else {
      countedPreview.textContent =
        currentAnalysis.countedText ||
        "Everything currently pasted was excluded by the active rules.";
      countedPreview.classList.toggle(
        "is-empty",
        !currentAnalysis.countedText.length,
      );
    }

    reviewSummary.textContent = buildReviewSummary(currentAnalysis);
    detectedSummary.textContent = buildDetectedSummary(currentAnalysis);
    suggestedSummary.textContent = buildSuggestedSummary(currentAnalysis);
    citationSummary.textContent = buildPreviewSummary(
      hasText,
      currentAnalysis,
      settings,
    );
    confidenceSummary.textContent = buildConfidenceSummary(currentAnalysis);
    sectionsSummary.textContent = buildSectionsSummary(currentAnalysis);
    detectedHeadingsSummary.textContent =
      buildDetectedHeadingsSummary(currentAnalysis);
    suggestedHeadingsSummary.textContent =
      buildSuggestedHeadingsSummary(currentAnalysis);
    contentsSummary.textContent = buildContentsSummary(currentAnalysis);

    renderEntryList(
      detectedList,
      currentAnalysis.detectedEntries,
      "No definite exclusions detected yet.",
    );
    renderEntryList(
      suggestedList,
      currentAnalysis.suggestedEntries,
      "Nothing suggested yet.",
    );
    renderParagraphConfidenceList(
      confidenceList,
      currentAnalysis.paragraphConfidence,
    );
    renderDetectedSections(detectedHeadingsList, currentAnalysis.sections);
    renderHeadingSuggestions(
      suggestedHeadingsList,
      currentAnalysis.suggestedHeadings,
    );

    missingSectionsCard.hidden = currentAnalysis.missingSectionWarnings.length === 0;
    renderMissingWarnings(
      missingSectionsList,
      currentAnalysis.missingSectionWarnings,
    );

    contentsToggle.disabled = currentAnalysis.detectedHeadings.length === 0;
    contentsToggle.hidden = contentsViewOpen;
    contentsToggle.textContent = "View contents";
    mainView.hidden = contentsViewOpen;
    contentsView.hidden =
      !contentsViewOpen || currentAnalysis.detectedHeadings.length === 0;

    renderContentsList(
      contentsList,
      availableContentsSections,
      selectedSectionId,
    );

    const selectedSection = availableContentsSections.find(
      (section) => section.id === selectedSectionId,
    );
    updateContentsDetail(selectedSection, {
      category: contentsDetailCategory,
      confidence: contentsDetailConfidence,
      characters: contentsDetailCharacters,
      density: contentsDetailDensity,
      detailBody: contentsDetailBody,
      detailEmpty: contentsDetailEmpty,
      detailMeta: contentsDetailMeta,
      detailPreview: contentsDetailPreview,
      detailReasons: contentsDetailReasons,
      detailStatus: contentsDetailStatus,
      detailTitle: contentsDetailTitle,
      previewHtml: selectedSection
        ? renderAnnotatedHtml(
            selectedSection.rawText,
            buildSectionTextAnnotations(currentAnalysis, settings, selectedSection),
          )
        : "",
      referenceCount: contentsDetailCitations,
      words: contentsDetailWords,
    });
  };

  textInput.addEventListener("input", render);
  excludeApaToggle.addEventListener("change", render);
  excludeChicagoToggle.addEventListener("change", render);
  excludeYearOnlyToggle.addEventListener("change", render);
  highlightExclusionsToggle.addEventListener("change", render);
  highlightConfidenceToggle.addEventListener("change", render);
  headingThreshold.addEventListener("input", render);
  clearButton.addEventListener("click", () => {
    textInput.value = "";
    exclusionOverrideState.manualExcludedIds.clear();
    exclusionOverrideState.manualIncludedIds.clear();
    sectionOverrideState.forcedHeadingIds.clear();
    sectionOverrideState.removedHeadingIds.clear();
    sectionOverrideState.categoryByLineId.clear();
    sectionOverrideState.includeBySectionId.clear();
    selectedSectionId = null;
    contentsViewOpen = false;
    textInput.focus();
    render();
  });
  contentsToggle.addEventListener("click", () => {
    if (contentsToggle.disabled) {
      return;
    }

    contentsViewOpen = true;
    render();
  });
  contentsBack.addEventListener("click", () => {
    contentsViewOpen = false;
    render();
  });
  reviewPanel.addEventListener("click", (event) => {
    const button = event.target.closest("[data-entry-id]");
    if (!button) {
      return;
    }

    const entry = currentAnalysis.entriesById.get(button.dataset.entryId);
    if (!entry) {
      return;
    }

    toggleEntry(entry, exclusionOverrideState);
    render();
  });
  document.querySelector(".sections-card")?.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-section-action]");
    if (!actionButton) {
      return;
    }

    const action = actionButton.dataset.sectionAction;

    if (action === "mark-heading" && actionButton.dataset.lineId) {
      sectionOverrideState.forcedHeadingIds.add(actionButton.dataset.lineId);
      sectionOverrideState.removedHeadingIds.delete(actionButton.dataset.lineId);
      render();
      return;
    }

    if (action === "remove-heading" && actionButton.dataset.lineId) {
      sectionOverrideState.removedHeadingIds.add(actionButton.dataset.lineId);
      sectionOverrideState.forcedHeadingIds.delete(actionButton.dataset.lineId);
      render();
      return;
    }

    if (action === "toggle-include" && actionButton.dataset.sectionId) {
      const section = currentAnalysis.sections.find(
        (candidate) => candidate.id === actionButton.dataset.sectionId,
      );

      if (!section) {
        return;
      }

      sectionOverrideState.includeBySectionId.set(
        section.id,
        !section.includedInTotal,
      );
      render();
    }
  });
  document.querySelector(".sections-card")?.addEventListener("change", (event) => {
    const select = event.target.closest("[data-section-category]");
    if (!select || !(select instanceof HTMLSelectElement)) {
      return;
    }

    sectionOverrideState.categoryByLineId.set(select.dataset.lineId, select.value);
    render();
  });
  contentsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-contents-section-id]");
    if (!button) {
      return;
    }

    selectedSectionId = button.dataset.contentsSectionId;
    render();
  });

  render();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initialiseCounter);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    analyseDocument,
    buildParagraphConfidenceAnalysis,
    buildSections,
    createExclusionOverrideState,
    createSectionOverrideState,
    detectHeadingCategory,
    extractCitationEntries,
    extractNarrativeEntries,
    findExclusionGroups,
    findNarrativeAuthor,
    normaliseHeadingText,
    renderAnnotatedHtml,
    renderProcessedRange,
    scoreHeadingCandidate,
  };
}
