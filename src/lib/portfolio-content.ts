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
  contributions: { skill: string; text: string }[];
  outcomes: { value: string; label: string; detail: string }[];
  flow?: { title: string; steps: { label: string; text: string }[] };
  context?: { title: string; blocks: { heading: string; text?: string; points?: string[] }[] };
  gallery?: { title: string; intro?: string; figures?: PortfolioFigure[]; groups?: PortfolioGalleryGroup[] };
  insight: string;
  sections: { heading: string; lead: string; points: string[]; details?: string[] }[];
  nextSteps?: {
    title: string;
    lead: string;
    figure?: PortfolioImage;
    figures?: PortfolioFigure[];
    items: { status: string; heading: string; text: string; inProgress?: boolean }[];
    note?: string;
  };
  takeaway: string;
  story: PortfolioStory;
}

/** A shorter, scannable telling of the case. Chapter figures index into the gallery figures (groups flattened in order), followed by nextSteps.figures. */
export interface PortfolioStory {
  glance: { label: string; text?: string; tags?: string[] }[];
  chapters: { label: string; heading: string; text: string; figures?: number[]; captions?: boolean }[];
  impact: { value: string; label: string }[];
  impactNote?: string;
  more?: { heading: string; points: string[] }[];
}

export interface PortfolioImage {
  file: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface PortfolioFigure extends PortfolioImage {
  label: string;
  heading: string;
  caption: string;
  size?: 'wide' | 'half' | 'third' | 'split';
}

export interface PortfolioGalleryGroup {
  title: string;
  intro?: string;
  figures: PortfolioFigure[];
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

function isContext(value: unknown): boolean {
  return value === undefined || (isRecord(value) && isText(value.title)
    && Array.isArray(value.blocks) && value.blocks.length > 0
    && value.blocks.every(block => isRecord(block) && isText(block.heading)
      && (isText(block.text) || isTextList(block.points))
      && (block.text === undefined || isText(block.text))
      && (block.points === undefined || isTextList(block.points))));
}

function isImage(value: unknown): value is Record<string, unknown> {
  return isRecord(value) && isText(value.alt)
    && typeof value.file === 'string' && /^[a-f0-9]+\.bin$/.test(value.file)
    && typeof value.width === 'number' && value.width > 0
    && typeof value.height === 'number' && value.height > 0
    && (value.caption === undefined || isText(value.caption));
}

function isFigure(value: unknown): boolean {
  return isImage(value) && ['label', 'heading', 'caption'].every(key => isText(value[key]))
    && (value.size === undefined || ['wide', 'half', 'third', 'split'].includes(value.size as string));
}

function isNextSteps(value: unknown): boolean {
  return value === undefined || (isRecord(value) && isText(value.title) && isText(value.lead)
    && (value.figure === undefined || isImage(value.figure))
    && (value.figures === undefined || (Array.isArray(value.figures) && value.figures.length > 0 && value.figures.every(isFigure)))
    && (value.note === undefined || isText(value.note))
    && Array.isArray(value.items) && value.items.length > 0
    && value.items.every(item => isRecord(item) && isText(item.status) && isText(item.heading) && isText(item.text)
      && (item.inProgress === undefined || typeof item.inProgress === 'boolean')));
}

function isFigureList(value: unknown): boolean {
  return Array.isArray(value) && value.length > 0 && value.every(isFigure);
}

function isGalleryGroup(value: unknown): boolean {
  return isRecord(value) && isText(value.title) && (value.intro === undefined || isText(value.intro)) && isFigureList(value.figures);
}

function isGallery(value: unknown): boolean {
  return value === undefined || (isRecord(value) && isText(value.title)
    && (value.intro === undefined || isText(value.intro))
    // A gallery holds either one flat list of figures or titled groups of figures.
    && (value.figures === undefined) !== (value.groups === undefined)
    && (value.figures === undefined || isFigureList(value.figures))
    && (value.groups === undefined || (Array.isArray(value.groups) && value.groups.length > 0 && value.groups.every(isGalleryGroup))));
}

function isStory(value: unknown): boolean {
  return isRecord(value)
    && Array.isArray(value.glance) && value.glance.length > 0
    && value.glance.every(item => isRecord(item) && isText(item.label) && (isText(item.text) || isTextList(item.tags)))
    && Array.isArray(value.chapters) && value.chapters.length > 0
    && value.chapters.every(item => isRecord(item) && ['label', 'heading', 'text'].every(key => isText(item[key]))
      && (item.figures === undefined || (Array.isArray(item.figures) && item.figures.every(index => Number.isInteger(index) && index >= 0))))
    && Array.isArray(value.impact) && value.impact.length > 0
    && value.impact.every(item => isRecord(item) && isText(item.value) && isText(item.label))
    && (value.impactNote === undefined || isText(value.impactNote))
    && (value.more === undefined || (Array.isArray(value.more) && value.more.every(item => isRecord(item) && isText(item.heading) && isTextList(item.points))));
}

function isSection(value: unknown): boolean {
  return isRecord(value) && isText(value.heading) && isText(value.lead) && isTextList(value.points)
    && (value.details === undefined || isTextList(value.details));
}

function isPortfolioCase(value: unknown): value is PortfolioCase {
  return isRecord(value)
    && (value.id === 'canvas' || value.id === 'guide' || value.id === 'home')
    && ['product', 'title', 'intro', 'role', 'scope', 'timeframe', 'focusMetric', 'insight', 'takeaway'].every(key => isText(value[key]))
    && isRecord(value.summary) && ['challenge', 'approach', 'impact'].every(key => isText((value.summary as Record<string, unknown>)[key]))
    && Array.isArray(value.contributions) && value.contributions.length > 0
    && value.contributions.every(item => isRecord(item) && isText(item.skill) && isText(item.text))
    && Array.isArray(value.outcomes) && value.outcomes.length > 0
    && value.outcomes.every(item => isRecord(item) && isText(item.value) && isText(item.label) && isText(item.detail))
    && isFlow(value.flow)
    && isContext(value.context)
    && isGallery(value.gallery)
    && Array.isArray(value.sections) && value.sections.length > 0
    && value.sections.every(isSection)
    && isNextSteps(value.nextSteps)
    && isStory(value.story);
}

export function isPortfolioContent(value: unknown): value is PortfolioContent {
  return isRecord(value) && value.version === 1
    && Array.isArray(value.caseStudies) && value.caseStudies.length === 3
    && value.caseStudies.every(isPortfolioCase)
    && new Set(value.caseStudies.map(story => story.id)).size === 3;
}
