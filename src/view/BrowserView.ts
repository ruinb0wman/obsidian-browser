import {ItemView, ViewState, ViewStateResult, WorkspaceLeaf} from 'obsidian'

export const VIEW_TYPE_BROWSER = 'browser-view'

export class BrowserView extends ItemView {
	iframe: HTMLIFrameElement
	addressBar: HTMLInputElement
	backButton: HTMLButtonElement
	forwardButton: HTMLButtonElement
	currentUrl: string = 'https://www.google.com'

	constructor(leaf: WorkspaceLeaf) {
		super(leaf)
	}

	getViewType(): string {
		return VIEW_TYPE_BROWSER
	}

	getDisplayText(): string {
		return `🌐 ${this.simplifyUrl(this.currentUrl)}`
	}

	private simplifyUrl(url: string): string {
		return url.replace(/^https?:\/\//, '')
	}

	async setState(state: ViewState, result: ViewStateResult): Promise<void> {
		if ('url' in state && typeof state.url === 'string') {
			this.currentUrl = state.url
			if (this.iframe) {
				this.iframe.src = state.url
			}
			if (this.addressBar) {
				this.addressBar.value = state.url
			}
		}
		await super.setState(state, result)
	}

	getState(): Record<string, unknown> {
		return {
			...super.getState(),
			url: this.currentUrl,
		}
	}

	async onOpen(): Promise<void> {
		const container = this.containerEl.children[1]
		if (!container) {
			return
		}

		container.empty()
		container.addClass('browser-container')

		// Create toolbar
		const toolbar = container.createDiv('browser-toolbar')
		this.createToolbar(toolbar)

		// Create iframe container
		const iframeContainer = container.createDiv('browser-iframe-container')

		// Create iframe
		this.iframe = iframeContainer.createEl('iframe', {
			attr: {
				sandbox: 'allow-scripts allow-same-origin allow-popups allow-forms',
				allow: 'fullscreen',
				src: this.currentUrl,
			},
		})
		this.iframe.addClass('browser-iframe')

		// Setup link interception
		this.setupLinkInterception()
	}

	createToolbar(toolbar: HTMLElement): void {
		// Back button
		this.backButton = toolbar.createEl('button', {
			text: '◀',
			title: 'Back',
		})
		this.backButton.addClass('browser-nav-button')
		this.backButton.addEventListener('click', () => {
			this.iframe.contentWindow?.history.back()
		})

		// Forward button
		this.forwardButton = toolbar.createEl('button', {
			text: '▶',
			title: 'Forward',
		})
		this.forwardButton.addClass('browser-nav-button')
		this.forwardButton.addEventListener('click', () => {
			this.iframe.contentWindow?.history.forward()
		})

		// Refresh button
		const refreshButton = toolbar.createEl('button', {
			text: '↻',
			title: 'Refresh',
		})
		refreshButton.addClass('browser-nav-button')
		refreshButton.addEventListener('click', () => {
			this.iframe.src = this.currentUrl
		})

		// Home button
		const homeButton = toolbar.createEl('button', {
			text: '🏠',
			title: 'Home (google)',
		})
		homeButton.addClass('browser-nav-button')
		homeButton.addEventListener('click', () => {
			void this.navigateTo('https://www.google.com')
		})

		// Address bar
		this.addressBar = toolbar.createEl('input', {
			type: 'text',
			placeholder: 'Enter URL or search...',
		})
		this.addressBar.addClass('browser-address-bar')
		this.addressBar.value = this.currentUrl
		this.addressBar.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') {
				const url = this.processInput(this.addressBar.value)
				this.navigateTo(url)
			}
		})
	}

	processInput(input: string): string {
		const trimmed = input.trim()
		if (trimmed === '') {
			return 'https://www.google.com'
		}

		// Check if it's a URL
		if (/^https?:\/\//.test(trimmed)) {
			return trimmed
		}

		// Check if it looks like a domain (contains . and no spaces)
		if (/^[a-zA-Z0-9][-a-zA-Z0-9]*\.[-a-zA-Z0-9.]+$/.test(trimmed)) {
			return `https://${trimmed}`
		}

		// Otherwise, treat as search query
		return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`
	}

	navigateTo(url: string): void {
		this.currentUrl = url
		this.iframe.src = url
		this.addressBar.value = url
	}

	setupLinkInterception(): void {
		// Monitor iframe load to update address bar
		this.iframe.addEventListener('load', () => {
			try {
				const iframeWindow = this.iframe.contentWindow

				if (!iframeWindow) {
					return
				}

				// Update address bar with current URL
				this.currentUrl = iframeWindow.location.href
				this.addressBar.value = this.currentUrl
			} catch {
				// Cross-origin restrictions may prevent access
				// Silently ignore cross-origin errors
			}
		})
	}

	async onClose(): Promise<void> {
		// Cleanup if needed
	}
}
