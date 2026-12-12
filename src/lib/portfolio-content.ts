export interface PortfolioCase {
  id: 'canvas' | 'guide' | 'home';
  product: string;
  title: string;
  intro: string;
  role: string;
  scope: string;
  timeframe: string;
  focusMetric: string;
  summary: { challenge: string; approach: string; impact: string };
  contributions: string[];
  outcomes: { value: string; label: string; detail: string }[];
  flow?: { title: string; steps: { label: string; text: string }[] };
  insight: string;
  sections: { heading: string; lead: string; points: string[]; details?: string[] }[];
  takeaway: string;
  notes: string[];
  source: string;
}

export interface PortfolioContent {
  version: 1;
  caseStudies: PortfolioCase[];
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isTextList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every(isText);
}

function isFlow(value: unknown): boolean {
  return value === undefined || (isRecord(value) && isText(value.title)
    && Array.isArray(value.steps) && value.steps.length > 0
    && value.steps.every(step => isRecord(step) && isText(step.label) && isText(step.text)));
}

function isSection(value: unknown): boolean {
  return isRecord(value) && isText(value.heading) && isText(value.lead) && isTextList(value.points)
    && (value.details === undefined || isTextList(value.details));
}

function isPortfolioCase(value: unknown): value is PortfolioCase {
  return isRecord(value)
    && (value.id === 'canvas' || value.id === 'guide' || value.id === 'home')
    && ['product', 'title', 'intro', 'role', 'scope', 'timeframe', 'focusMetric', 'insight', 'takeaway', 'source'].every(key => isText(value[key]))
    && isRecord(value.summary) && ['challenge', 'approach', 'impact'].every(key => isText((value.summary as Record<string, unknown>)[key]))
    && isTextList(value.contributions)
    && isTextList(value.notes)
    && Array.isArray(value.outcomes) && value.outcomes.length > 0
    && value.outcomes.every(item => isRecord(item) && isText(item.value) && isText(item.label) && isText(item.detail))
    && isFlow(value.flow)
    && Array.isArray(value.sections) && value.sections.length > 0
    && value.sections.every(isSection);
}

export function isPortfolioContent(value: unknown): value is PortfolioContent {
  return isRecord(value) && value.version === 1
    && Array.isArray(value.caseStudies) && value.caseStudies.length === 3
    && value.caseStudies.every(isPortfolioCase)
    && new Set(value.caseStudies.map(story => story.id)).size === 3;
}
