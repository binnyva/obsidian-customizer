import { App, PluginSettingTab, Setting } from 'obsidian';
import type CustomizerPlugin from './main';

export interface PluginSettings {
	exampleSetting: string;
}

export const DEFAULT_SETTINGS: PluginSettings = {
	exampleSetting: 'default'
};

export class SettingsTab extends PluginSettingTab {
	plugin: CustomizerPlugin;

	constructor(app: App, plugin: CustomizerPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Example setting')
			.setDesc('This is an example setting')
			.addText(text => text
				.setPlaceholder('Enter value')
				.setValue(this.plugin.settings.exampleSetting)
				.onChange(async (value) => {
					this.plugin.settings.exampleSetting = value;
					await this.plugin.saveSettings();
				}));
	}
}
