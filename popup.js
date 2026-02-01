// Popup script for BlockSite Pro - CRUD Operations

class BlockSiteManager {
    constructor() {
        this.blockedSites = [];
        this.init();
    }

    async init() {
        await this.loadSites();
        this.setupEventListeners();
        this.renderSites();
    }

    async loadSites() {
        const result = await chrome.storage.local.get(['blockedSites']);
        this.blockedSites = result.blockedSites || [];
    }

    async saveSites() {
        await chrome.storage.local.set({ blockedSites: this.blockedSites });
        // Notify background script to update rules
        chrome.runtime.sendMessage({ action: 'updateRules' });
    }

    setupEventListeners() {
        // Add button
        document.getElementById('addBtn').addEventListener('click', () => this.addSite());

        // Enter key on input
        document.getElementById('websiteInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addSite();
        });

        // Export button
        document.getElementById('exportBtn').addEventListener('click', () => this.exportData());

        // Import button
        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });

        // File input
        document.getElementById('fileInput').addEventListener('change', (e) => this.importData(e));
    }

    // CREATE
    async addSite() {
        const input = document.getElementById('websiteInput');
        let url = input.value.trim().toLowerCase();

        if (!url) {
            this.showNotification('Please enter a website URL', 'error');
            return;
        }

        // Clean URL (remove protocol, www, and paths)
        url = url.replace(/^(https?:\/\/)?(www\.)?/, '');
        url = url.split('/')[0]; // Keep only domain, remove path and trailing slash

        // Validate URL
        if (!this.isValidDomain(url)) {
            this.showNotification('Please enter a valid domain', 'error');
            return;
        }

        // Check for duplicates
        if (this.blockedSites.some(site => site.url === url)) {
            this.showNotification('Website already blocked', 'error');
            return;
        }

        // Add new site
        const newSite = {
            id: Date.now().toString(),
            url: url,
            enabled: true,
            addedDate: new Date().toISOString()
        };

        this.blockedSites.unshift(newSite);
        await this.saveSites();
        this.renderSites();

        input.value = '';
        input.focus();

        this.showNotification(`✓ ${url} blocked successfully`, 'success');
    }

    // READ (render)
    renderSites() {
        const container = document.getElementById('sitesList');
        const emptyState = document.getElementById('emptyState');
        const countBadge = document.getElementById('siteCount');

        countBadge.textContent = this.blockedSites.length;

        if (this.blockedSites.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');

        container.innerHTML = this.blockedSites.map(site => `
      <div class="site-item ${!site.enabled ? 'disabled' : ''}" data-id="${site.id}">
        <div class="toggle-checkbox ${site.enabled ? 'active' : ''}" data-id="${site.id}"></div>
        <div class="site-info">
          <div class="site-url">${site.url}</div>
          <div class="site-date">Added ${this.formatDate(site.addedDate)}</div>
        </div>
        <div class="site-actions">
          <button class="icon-btn delete" data-id="${site.id}" title="Delete">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 4H13M12 4L11.5 12C11.5 12.5523 11.0523 13 10.5 13H5.5C4.94772 13 4.5 12.5523 4.5 12L4 4M6 2H10" 
                stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    `).join('');

        // Add event listeners to dynamically created elements
        container.querySelectorAll('.toggle-checkbox').forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.toggleSite(id);
            });
        });

        container.querySelectorAll('.delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.deleteSite(id);
            });
        });
    }

    // UPDATE (toggle)
    async toggleSite(id) {
        const site = this.blockedSites.find(s => s.id === id);
        if (site) {
            site.enabled = !site.enabled;
            await this.saveSites();
            this.renderSites();

            const status = site.enabled ? 'enabled' : 'disabled';
            this.showNotification(`${site.url} ${status}`, 'info');
        }
    }

    // DELETE
    async deleteSite(id) {
        const site = this.blockedSites.find(s => s.id === id);
        if (!site) return;

        // Simple confirmation via animation
        this.blockedSites = this.blockedSites.filter(s => s.id !== id);
        await this.saveSites();
        this.renderSites();

        this.showNotification(`${site.url} removed`, 'info');
    }

    // EXPORT
    exportData() {
        const dataStr = JSON.stringify(this.blockedSites, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `blocksite-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
        this.showNotification('Data exported successfully', 'success');
    }

    // IMPORT
    async importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            const importedSites = JSON.parse(text);

            if (!Array.isArray(importedSites)) {
                throw new Error('Invalid format');
            }

            // Validate structure
            const isValid = importedSites.every(site =>
                site.id && site.url && typeof site.enabled === 'boolean'
            );

            if (!isValid) {
                throw new Error('Invalid data structure');
            }

            this.blockedSites = importedSites;
            await this.saveSites();
            this.renderSites();

            this.showNotification(`Imported ${importedSites.length} websites`, 'success');
        } catch (error) {
            this.showNotification('Failed to import: Invalid file', 'error');
        }

        // Reset file input
        event.target.value = '';
    }

    // Utility functions
    isValidDomain(domain) {
        const pattern = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i;
        return pattern.test(domain);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString();
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6'};
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      z-index: 1000;
      animation: slideInRight 0.3s ease;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Initialize the manager
const manager = new BlockSiteManager();
