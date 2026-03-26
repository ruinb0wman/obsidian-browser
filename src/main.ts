import {Menu, Plugin} from 'obsidian'
import {BrowserSettingTab, BrowserSettings, DEFAULT_SETTINGS} from './settings'
import {BrowserView, VIEW_TYPE_BROWSER} from './view/BrowserView'

export default class ObsidianBrowserPlugin extends Plugin {
	settings: BrowserSettings

	async onload(): Promise<void> {
		await this.loadSettings()

		// Register the browser view
		this.registerView(VIEW_TYPE_BROWSER, (leaf) => new BrowserView(leaf))

		// Add ribbon icon
		this.addRibbonIcon('globe', 'Open browser', () => {
			void this.activateView()
		})

		// Add command
		this.addCommand({
			id: 'open-browser',
			name: 'Open browser',
			callback: () => {
				void this.activateView()
			},
		})

		// Add context menu for external URLs
		this.registerEvent(
			this.app.workspace.on('url-menu', (menu: Menu, url: string) => {
				menu.addItem((item) => {
					item.setTitle('Open in Obsidian')
						.setIcon('globe')
						.onClick(() => {
							void this.openBrowserWithUrl(url)
						})
				})
			}),
		)

		// Add settings tab
		this.addSettingTab(new BrowserSettingTab(this.app, this))
	}

	onunload(): void {
		// Don't detach leaves here - let Obsidian manage the view state
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<BrowserSettings>)
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings)
	}

	async activateView(): Promise<void> {
		const {workspace} = this.app

		// Create new leaf in tab (always create new tab for browser)
		const leaf = workspace.getLeaf('tab')
		if (leaf) {
			await leaf.setViewState({
				type: VIEW_TYPE_BROWSER,
				active: true,
			})
			void workspace.revealLeaf(leaf)
		}
	}

	async openBrowserWithUrl(url: string): Promise<void> {
		const {workspace} = this.app

		// Create new leaf in tab
		const leaf = workspace.getLeaf('tab')
		if (leaf) {
			await leaf.setViewState({
				type: VIEW_TYPE_BROWSER,
				active: true,
				state: {url},
			})
			void workspace.revealLeaf(leaf)
		}
	}
}
