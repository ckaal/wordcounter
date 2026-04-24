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

function createOverrideState() {
  return {
    manualExcludedIds: new Set(),
    manualIncludedIds: new Set(),
  };
}

function normaliseSettings(settings) {
  if (typeof settings === "boolean") {
    return {
      excludeCitations: settings,
      excludeYearOnly: false,
    };
  }

  return {
    excludeCitations: Boolean(settings?.excludeCitations),
    excludeYearOnly: Boolean(settings?.excludeYearOnly),
  };
}

function getOverrideSet(value) {
  return value instanceof Set ? value : new Set();
}

function normaliseOverrideState(overrideState) {
  return {
    manualExcludedIds: getOverrideSet(overrideState?.manualExcludedIds),
    manualIncludedIds: getOverrideSet(overrideState?.manualIncludedIds),
  };
}

function pruneOverrideState(overrideState, validIds) {
  for (const id of overrideState.manualExcludedIds) {
    if (!validIds.has(id)) {
      overrideState.manualExcludedIds.delete(id);
    }
  }

  for (const id of overrideState.manualIncludedIds) {
    if (!validIds.has(id)) {
      overrideState.manualIncludedIds.delete(id);
    }
  }
}

function normaliseAuthorText(authorText) {
  return authorText
    .replace(/\[[A-Z]{2,}\]/g, " ")
    .replace(/[,&]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanAuthorToken(token) {
  return token.replace(/^[^0-9\p{L}&]+|[^0-9\p{L}.&'’-]+$/gu, "");
}

function isLikelyAuthorText(authorText) {
  const normalised = normaliseAuthorText(authorText);

  if (!normalised || /[0-9=%]/.test(normalised)) {
    return false;
  }

  const words = normalised.split(/\s+/);
  if (words.length > 10) {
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

  return meaningfulWords.some((word) => /[A-Z]/.test(word));
}

function splitCitationSegments(groupText) {
  return groupText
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
      .replace(/,\s*$/, "")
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
  const matches = Array.from(groupText.matchAll(YEAR_ONLY_ENTRY_PATTERN), (match) =>
    match[0].trim(),
  );

  if (!matches.length) {
    return [];
  }

  let residue = groupText;
  for (const entry of matches) {
    residue = residue.replace(entry, " ");
  }

  residue = residue.replace(/[;,\s]+/g, " ").trim();
  return residue.length === 0 ? matches : [];
}

function createEntry(groupId, index, options) {
  return {
    id: `${groupId}:entry:${index}`,
    content: options.content,
    displayText: options.displayText,
    kind: options.kind,
    rule: options.rule,
    section: options.section,
    start: options.start,
  };
}

function createGroup(options) {
  return {
    end: options.end,
    entries: options.entries,
    rawText: options.rawText,
    renderIncluded: options.renderIncluded,
    start: options.start,
  };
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
  const groupId = `detected-bracketed:${start}:${rawGroup.length}`;
  const entries = citationEntries.map((entry, index) =>
    createEntry(groupId, index, {
      content: entry,
      displayText: `${openingBracket}${entry}${closingBracket}`,
      kind: "Bracketed citation",
      rule: "citations",
      section: "detected",
      start,
    }),
  );

  return createGroup({
    end: start + rawGroup.length,
    entries,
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
  const beforeBracket = text.slice(0, bracketStart).replace(/\s+$/u, "");
  if (!beforeBracket) {
    return null;
  }

  const context = beforeBracket.slice(Math.max(0, beforeBracket.length - 120));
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

  const narrativeEntries = extractNarrativeEntries(innerText);
  if (!narrativeEntries.length) {
    return null;
  }

  const openingBracket = rawGroup[0];
  const closingBracket = rawGroup[rawGroup.length - 1];
  const groupId = `detected-narrative:${start}:${rawGroup.length}`;
  const entries = narrativeEntries.map((entry, index) =>
    createEntry(groupId, index, {
      content: entry,
      displayText: `${authorText} ${openingBracket}${entry}${closingBracket}`,
      kind: "Narrative citation",
      rule: "citations",
      section: "detected",
      start,
    }),
  );

  return createGroup({
    end: start + rawGroup.length,
    entries,
    rawText: rawGroup,
    renderIncluded(includedEntries) {
      return `${openingBracket}${includedEntries
        .map((entry) => entry.content)
        .join(", ")}${closingBracket}`;
    },
    start,
  });
}

function classifyYearOnlyGroup(rawGroup, start) {
  const innerText = rawGroup.slice(1, -1).trim();
  if (!EXACT_YEAR_PATTERN.test(innerText)) {
    return null;
  }

  const groupId = `detected-year-only:${start}:${rawGroup.length}`;
  const entry = createEntry(groupId, 0, {
    content: innerText,
    displayText: rawGroup,
    kind: "Year-only bracket",
    rule: "year-only",
    section: "detected",
    start,
  });

  return createGroup({
    end: start + rawGroup.length,
    entries: [entry],
    rawText: rawGroup,
    renderIncluded(includedEntries) {
      return includedEntries.length ? rawGroup : " ";
    },
    start,
  });
}

function classifySuggestedGroup(rawGroup, start) {
  const innerText = rawGroup.slice(1, -1).trim();
  if (!YEAR_PATTERN.test(innerText)) {
    return null;
  }

  const groupId = `suggested:${start}:${rawGroup.length}`;
  const entry = createEntry(groupId, 0, {
    content: rawGroup,
    displayText: rawGroup,
    kind: "Suggested exclusion",
    rule: "suggested",
    section: "suggested",
    start,
  });

  return createGroup({
    end: start + rawGroup.length,
    entries: [entry],
    rawText: rawGroup,
    renderIncluded(includedEntries) {
      return includedEntries.length ? rawGroup : " ";
    },
    start,
  });
}

function findReviewGroups(text) {
  const groups = [];

  for (const match of text.matchAll(BRACKETED_GROUP_PATTERN)) {
    if (match.index === undefined) {
      continue;
    }

    const rawGroup = match[0];
    const start = match.index;

    const classifiers = [
      () => classifyBracketedCitationGroup(rawGroup, start),
      () => classifyNarrativeGroup(text, rawGroup, start),
      () => classifyYearOnlyGroup(rawGroup, start),
      () => classifySuggestedGroup(rawGroup, start),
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

  return groups;
}

function shouldAutoExclude(entry, settings) {
  if (entry.rule === "citations") {
    return settings.excludeCitations;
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
      excluded: false,
      exclusionSource: "manual-include",
      autoExcluded,
    };
  }

  if (manuallyExcluded || autoExcluded) {
    return {
      ...entry,
      excluded: true,
      exclusionSource: manuallyExcluded && !autoExcluded ? "manual" : "auto",
      autoExcluded,
    };
  }

  return {
    ...entry,
    excluded: false,
    exclusionSource: "none",
    autoExcluded,
  };
}

function cleanupText(text) {
  return text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([(\[])\s+/g, "$1")
    .replace(/\s+([)\]])/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function applyGroupExclusions(text, groups) {
  if (!groups.length) {
    return text;
  }

  let cleanedText = text;

  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const group = groups[index];
    const includedEntries = group.entries.filter((entry) => !entry.excluded);

    let replacement = group.rawText;
    if (!includedEntries.length) {
      replacement = " ";
    } else if (includedEntries.length !== group.entries.length) {
      replacement = group.renderIncluded(includedEntries);
    }

    cleanedText =
      cleanedText.slice(0, group.start) + replacement + cleanedText.slice(group.end);
  }

  return cleanupText(cleanedText);
}

function countWords(text) {
  const matches = text.match(WORD_PATTERN);
  return matches ? matches.length : 0;
}

function analyseText(text, settingsInput, overrideInput) {
  const settings = normaliseSettings(settingsInput);
  const overrideState = normaliseOverrideState(overrideInput);
  const groups = findReviewGroups(text);
  const validIds = new Set(
    groups.flatMap((group) => group.entries.map((entry) => entry.id)),
  );

  pruneOverrideState(overrideState, validIds);

  const entryMap = new Map();
  const groupsWithState = groups.map((group) => {
    const entries = group.entries.map((entry) => {
      const resolved = resolveEntryState(entry, settings, overrideState);
      entryMap.set(resolved.id, resolved);
      return resolved;
    });

    return {
      ...group,
      entries,
    };
  });

  const entries = groupsWithState.flatMap((group) => group.entries);
  const processedText = applyGroupExclusions(text, groupsWithState);
  const detectedEntries = entries.filter((entry) => entry.section === "detected");
  const suggestedEntries = entries.filter((entry) => entry.section === "suggested");
  const excludedEntries = entries.filter((entry) => entry.excluded);
  const citationEntries = entries.filter((entry) => entry.rule === "citations");

  return {
    characterCount: processedText.length,
    citationCount: citationEntries.length,
    detectedEntries,
    entries,
    entriesById: entryMap,
    excludedEntries,
    processedText,
    removedCharacters: Math.max(text.length - processedText.length, 0),
    suggestedEntries,
    totalCharacters: text.length,
    wordCount: countWords(processedText),
  };
}

function formatNumber(value) {
  return value.toLocaleString("en-GB");
}

function pluralise(count, singular, plural) {
  return count === 1 ? singular : plural;
}

function formatList(items) {
  if (items.length === 0) {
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

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function buildCountMode(settings, analysis) {
  const activeModes = [];

  if (settings.excludeCitations) {
    activeModes.push("APA-style citations");
  }

  if (settings.excludeYearOnly) {
    activeModes.push("year-only brackets");
  }

  const manualExcludedCount = analysis.excludedEntries.filter(
    (entry) => entry.exclusionSource === "manual",
  ).length;

  if (!activeModes.length && !manualExcludedCount) {
    return "Counting everything pasted.";
  }

  if (activeModes.length && manualExcludedCount) {
    return `Counts are excluding ${formatList(activeModes)} plus ${formatNumber(
      manualExcludedCount,
    )} manual ${pluralise(manualExcludedCount, "override", "overrides")}.`;
  }

  if (activeModes.length) {
    return `Counts are excluding ${formatList(activeModes)}.`;
  }

  return `Counts are keeping everything except ${formatNumber(
    manualExcludedCount,
  )} manually excluded ${pluralise(manualExcludedCount, "item", "items")}.`;
}

function buildReviewSummary(analysis) {
  if (!analysis.entries.length) {
    return "No exclusions found yet.";
  }

  const excludedCount = analysis.excludedEntries.length;
  const suggestedCount = analysis.suggestedEntries.filter(
    (entry) => !entry.excluded,
  ).length;

  if (excludedCount) {
    return `${formatNumber(excludedCount)} ${pluralise(
      excludedCount,
      "item is",
      "items are",
    )} excluded right now. ${formatNumber(suggestedCount)} ${pluralise(
      suggestedCount,
      "suggestion is",
      "suggestions are",
    )} still waiting.`;
  }

  return `${formatNumber(suggestedCount)} ${pluralise(
    suggestedCount,
    "suggestion is",
    "suggestions are",
  )} waiting. Nothing is excluded yet.`;
}

function buildDetectedSummary(analysis) {
  if (!analysis.detectedEntries.length) {
    return "No definite exclusions detected yet.";
  }

  const excludedCount = analysis.detectedEntries.filter((entry) => entry.excluded).length;
  const yearOnlyCount = analysis.detectedEntries.filter(
    (entry) => entry.rule === "year-only",
  ).length;
  const citationCount = analysis.detectedEntries.filter(
    (entry) => entry.rule === "citations",
  ).length;

  return `${formatNumber(citationCount)} ${pluralise(
    citationCount,
    "citation",
    "citations",
  )} and ${formatNumber(yearOnlyCount)} ${pluralise(
    yearOnlyCount,
    "year-only bracket",
    "year-only brackets",
  )} found. ${formatNumber(excludedCount)} ${pluralise(
    excludedCount,
    "is",
    "are",
  )} excluded right now.`;
}

function buildSuggestedSummary(analysis) {
  if (!analysis.suggestedEntries.length) {
    return "Nothing suggested yet.";
  }

  const excludedCount = analysis.suggestedEntries.filter((entry) => entry.excluded).length;
  const availableCount = analysis.suggestedEntries.length - excludedCount;

  if (!excludedCount) {
    return `${formatNumber(availableCount)} ${pluralise(
      availableCount,
      "item looks",
      "items look",
    )} worth checking.`;
  }

  return `${formatNumber(availableCount)} ${pluralise(
    availableCount,
    "suggestion is",
    "suggestions are",
  )} still available. ${formatNumber(excludedCount)} ${pluralise(
    excludedCount,
    "has",
    "have",
  )} been excluded manually.`;
}

function buildPreviewSummary(hasSourceText, analysis) {
  if (!hasSourceText) {
    return "No citations detected yet.";
  }

  if (analysis.excludedEntries.length) {
    return `${formatNumber(analysis.excludedEntries.length)} ${pluralise(
      analysis.excludedEntries.length,
      "item is",
      "items are",
    )} excluded from the current count, removing ${formatNumber(
      analysis.removedCharacters,
    )} ${pluralise(
      analysis.removedCharacters,
      "character",
      "characters",
    )}.`;
  }

  if (analysis.suggestedEntries.length) {
    return `Nothing is excluded right now. ${formatNumber(
      analysis.suggestedEntries.length,
    )} ${pluralise(
      analysis.suggestedEntries.length,
      "suggestion is",
      "suggestions are",
    )} waiting in the side panel.`;
  }

  if (analysis.citationCount) {
    return `${formatNumber(analysis.citationCount)} ${pluralise(
      analysis.citationCount,
      "citation was",
      "citations were",
    )} detected. Use the side panel to override individual items.`;
  }

  return "No APA-style citations were detected.";
}

function buildStatusLabel(entry) {
  if (entry.excluded) {
    return "Excluded";
  }

  if (entry.section === "suggested") {
    return "Suggested";
  }

  return "Included";
}

function buildActionLabel(entry) {
  return entry.excluded ? "Include back" : "Exclude";
}

function buildHelperText(entry) {
  if (entry.rule === "citations") {
    if (entry.exclusionSource === "manual-include") {
      return "Included back manually, even though the automatic citation rule would exclude it.";
    }

    if (entry.excluded) {
      return "Strong APA-style match. It is excluded from the count right now.";
    }

    return "Strong APA-style match. You can still exclude or include it individually.";
  }

  if (entry.rule === "year-only") {
    if (entry.exclusionSource === "manual-include") {
      return "Included back manually, even though the year-only bracket rule would exclude it.";
    }

    if (entry.excluded) {
      return "Bracket contains only a 4-digit year and is excluded right now.";
    }

    return "Bracket contains only a 4-digit year. Turn on the setting or exclude it manually if you want it removed.";
  }

  if (entry.excluded) {
    return "Contains a year in brackets but did not fully match the stricter APA rules, so this one was excluded manually.";
  }

  return "Contains a year in brackets but did not fully match the stricter APA rules, so it is only suggested.";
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
    status.className = `status-pill ${entry.excluded ? "is-excluded" : "is-included"}`;
    status.textContent = buildStatusLabel(entry);

    head.append(kind, status);

    const text = document.createElement("p");
    text.className = "item-text";
    text.textContent = entry.displayText;

    const helper = document.createElement("p");
    helper.className = "item-helper";
    helper.textContent = buildHelperText(entry);

    const button = document.createElement("button");
    button.className = `item-action${entry.excluded ? " is-secondary" : ""}`;
    button.type = "button";
    button.dataset.entryId = entry.id;
    button.textContent = buildActionLabel(entry);

    item.append(head, text, helper, button);
    container.append(item);
  }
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

  if (entry.autoExcluded) {
    return;
  }

  overrideState.manualExcludedIds.add(entry.id);
}

function initialiseCounter() {
  const textInput = document.querySelector("#source-text");
  const excludeCitationsToggle = document.querySelector("#exclude-citations");
  const excludeYearOnlyToggle = document.querySelector("#exclude-year-only");
  const clearButton = document.querySelector("#clear-text");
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

  if (
    !textInput ||
    !excludeCitationsToggle ||
    !excludeYearOnlyToggle ||
    !clearButton ||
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
    !citationSummary
  ) {
    return;
  }

  const overrideState = createOverrideState();
  let currentAnalysis = analyseText("", {
    excludeCitations: excludeCitationsToggle.checked,
    excludeYearOnly: excludeYearOnlyToggle.checked,
  }, overrideState);

  const render = () => {
    const settings = {
      excludeCitations: excludeCitationsToggle.checked,
      excludeYearOnly: excludeYearOnlyToggle.checked,
    };

    currentAnalysis = analyseText(textInput.value, settings, overrideState);

    const hasSourceText = textInput.value.trim().length > 0;
    const isEmpty = currentAnalysis.processedText.length === 0;

    wordCount.textContent = formatNumber(currentAnalysis.wordCount);
    characterCount.textContent = formatNumber(currentAnalysis.characterCount);
    citationCount.textContent = formatNumber(currentAnalysis.citationCount);
    citationCountNote.textContent = currentAnalysis.citationCount
      ? `${formatNumber(currentAnalysis.citationCount)} definite APA-style ${pluralise(
          currentAnalysis.citationCount,
          "match",
          "matches",
        )}`
      : "Definite APA-style matches";

    countMode.textContent = buildCountMode(settings, currentAnalysis);
    countedPreview.textContent = hasSourceText
      ? isEmpty
        ? "Everything currently pasted was removed by your active exclusions."
        : currentAnalysis.processedText
      : "Paste some text to see the live preview.";
    countedPreview.classList.toggle("is-empty", !hasSourceText || isEmpty);

    reviewSummary.textContent = buildReviewSummary(currentAnalysis);
    detectedSummary.textContent = buildDetectedSummary(currentAnalysis);
    suggestedSummary.textContent = buildSuggestedSummary(currentAnalysis);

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

    citationSummary.textContent = buildPreviewSummary(hasSourceText, currentAnalysis);
  };

  textInput.addEventListener("input", render);
  excludeCitationsToggle.addEventListener("change", render);
  excludeYearOnlyToggle.addEventListener("change", render);
  reviewPanel.addEventListener("click", (event) => {
    const button = event.target.closest("[data-entry-id]");
    if (!button) {
      return;
    }

    const entry = currentAnalysis.entriesById.get(button.dataset.entryId);
    if (!entry) {
      return;
    }

    toggleEntry(entry, overrideState);
    render();
  });
  clearButton.addEventListener("click", () => {
    textInput.value = "";
    overrideState.manualExcludedIds.clear();
    overrideState.manualIncludedIds.clear();
    textInput.focus();
    render();
  });

  render();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", initialiseCounter);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    analyseText,
    classifyBracketedCitationGroup,
    classifyNarrativeGroup,
    classifySuggestedGroup,
    classifyYearOnlyGroup,
    createOverrideState,
    extractCitationEntries,
    extractNarrativeEntries,
    findNarrativeAuthor,
    findReviewGroups,
    isLikelyAuthorText,
  };
}
