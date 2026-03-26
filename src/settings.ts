import {App, PluginSettingTab, Setting} from 'obsidian'
import type ObsidianBrowserPlugin from './main'

export interface BrowserSettings {
	homepage: string
}

export const DEFAULT_SETTINGS: BrowserSettings = {
	homepage: 'https://www.google.com',
}

export class BrowserSettingTab extends PluginSettingTab {
	plugin: ObsidianBrowserPlugin

	constructor(app: App, plugin: ObsidianBrowserPlugin) {
		super(app, plugin)
		this.plugin = plugin
	}

	display(): void {
		const {containerEl} = this

		containerEl.empty()

		new Setting(containerEl)
			.setName('Homepage')
			.setDesc('The default page to open when launching the browser')
			.addText((text) =>
				text
					.setPlaceholder('https://www.google.com')
					.setValue(this.plugin.settings.homepage)
					.onChange(async (value) => {
						this.plugin.settings.homepage = value || DEFAULT_SETTINGS.homepage
						await this.plugin.saveSettings()
					}),
			)
	}
}
