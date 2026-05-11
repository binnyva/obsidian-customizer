import { App, MarkdownView, MetadataCache, TFile, normalizePath, moment } from 'obsidian';

interface DailyNotesOptions {
	folder?: string;
	format?: string;
}

type InjectResult = 'injected' | 'not-daily' | 'not-ready' | 'no-file';

const HEADER_CLASS = 'customizer-daily-header';

interface InternalDailyNotesPlugin {
	instance?: { options?: DailyNotesOptions };
}

interface AppWithInternals extends App {
	internalPlugins: { getPluginById(id: string): InternalDailyNotesPlugin | null };
}

interface MetadataCacheWithBacklinks extends MetadataCache {
	getBacklinksForFile?(file: TFile): { data: Record<string, unknown> } | null;
}

function getDailyNotesSettings(app: App): Required<DailyNotesOptions> {
	const plugin = (app as AppWithInternals).internalPlugins.getPluginById('daily-notes');
	const options: DailyNotesOptions = plugin?.instance?.options ?? {};
	return {
		folder: options.folder ?? '',
		format: options.format ?? 'YYYY-MM-DD',
	};
}

function isDailyNote(file: TFile, folder: string, format: string): boolean {
	if (folder) {
		const normalizedFolder = normalizePath(folder);
		const fileFolder = file.parent ? normalizePath(file.parent.path) : '';
		if (fileFolder !== normalizedFolder) return false;
	}
	return moment(file.basename, format, true).isValid();
}

function getBacklinkCount(app: App, file: TFile): number {
	const cache = app.metadataCache as MetadataCacheWithBacklinks;
	const backlinks = cache.getBacklinksForFile?.(file);
	return backlinks ? Object.keys(backlinks.data).length : 0;
}

function formatLinkText(count: number): string {
	if (count === 0) return 'No links';
	if (count === 1) return '1 link';
	return `${count} links`;
}

function openBacklinksPanel(app: App): void {
	const existing = app.workspace.getLeavesOfType('backlink');
	if (existing.length > 0) {
		void app.workspace.revealLeaf(existing[0]);
		return;
	}
	const leaf = app.workspace.getRightLeaf(false);
	if (leaf) void leaf.setViewState({ type: 'backlink', active: true });
}

export function cleanupDailyHeader(view: MarkdownView): void {
	view.contentEl.querySelectorAll(`.${HEADER_CLASS}`).forEach(el => el.remove());
}

export function injectDailyHeader(app: App, view: MarkdownView): InjectResult {
	cleanupDailyHeader(view);

	const file = view.file;
	if (!file) return 'no-file';

	const { folder, format } = getDailyNotesSettings(app);
	if (!isDailyNote(file, folder, format)) return 'not-daily';

	const container = view.contentEl;
	const metadataEl = container.querySelector('.metadata-container');
	const titleEl = container.querySelector('.inline-title');

	if (!metadataEl && !titleEl) return 'not-ready';

	const weekday = moment(file.basename, format, true).format('dddd');
	const linkText = formatLinkText(getBacklinkCount(app, file));

	const header = createDiv({ cls: HEADER_CLASS });
	header.createSpan({ cls: 'customizer-weekday', text: weekday });
	header.createSpan({ cls: 'customizer-separator', text: ' · ' });

	const backlinksEl = header.createSpan({
		cls: 'customizer-backlinks',
		text: linkText,
		attr: {
			role: 'button',
			tabindex: '0',
			'aria-label': 'Open backlinks panel',
			'data-tooltip-position': 'bottom',
		},
	});

	backlinksEl.addEventListener('click', () => openBacklinksPanel(app));
	backlinksEl.addEventListener('keydown', (e: KeyboardEvent) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			openBacklinksPanel(app);
		}
	});

	if (metadataEl) {
		metadataEl.insertAdjacentElement('beforebegin', header);
	} else if (titleEl) {
		titleEl.insertAdjacentElement('afterend', header);
	}

	return 'injected';
}
