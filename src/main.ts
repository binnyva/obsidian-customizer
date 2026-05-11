import { Plugin, MarkdownView } from 'obsidian';
import { PluginSettings, SettingsTab, DEFAULT_SETTINGS } from './settings';
import { injectDailyHeader, cleanupDailyHeader } from './daily-note-enhancer';

export default class CustomizerPlugin extends Plugin {
	settings: PluginSettings = DEFAULT_SETTINGS;

	async onload(): Promise<void> {
		await this.loadSettings();
		this.addSettingTab(new SettingsTab(this.app, this));

		this.registerEvent(
			this.app.workspace.on('active-leaf-change', () => this.enhanceActiveView())
		);

		this.registerEvent(
			this.app.workspace.on('layout-change', () => this.enhanceActiveView())
		);

		this.registerEvent(
			this.app.metadataCache.on('resolved', () => this.enhanceActiveView())
		);

		this.registerEvent(
			this.app.metadataCache.on('changed', () => this.enhanceActiveView())
		);

		this.app.workspace.onLayoutReady(() => this.enhanceActiveView());
	}

	onunload(): void {
		this.app.workspace.iterateAllLeaves(leaf => {
			if (leaf.view instanceof MarkdownView) {
				cleanupDailyHeader(leaf.view);
			}
		});
	}

	private enhanceActiveView(): void {
		const view = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!view) return;

		const result = injectDailyHeader(this.app, view);
		if (result === 'not-ready') {
			activeWindow.setTimeout(() => {
				const retryView = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (retryView) injectDailyHeader(this.app, retryView);
			}, 100);
		}
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<PluginSettings>);
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}
}
