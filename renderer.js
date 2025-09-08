
const fs = require('fs');
const path = require('path');
const { ipcRenderer } = require('electron');
const settingsPath = path.join(__dirname, 'settings.json');

let currentProfile = 'guest';

function addTab(url = 'https://example.com') {
  const settings = JSON.parse(fs.readFileSync(settingsPath));
  const blocked = settings.blocked_sites || [];
  if (blocked.some(site => url.includes(site))) {
    alert('This site is blocked.');
    return;
  }

  const tabId = `tab-${Date.now()}`;
  const tabButton = document.createElement('div');
  tabButton.className = 'tab-button';
  tabButton.innerHTML = `<span onclick="switchTab('${tabId}')">Tab</span>`;
  document.getElementById('tab-bar').appendChild(tabButton);

  const webview = document.createElement('webview');
  webview.id = tabId;
  webview.src = url;
  webview.style.width = '100%';
  webview.style.height = '600px';
  webview.style.display = 'none';
  document.getElementById('tabs').appendChild(webview);

  switchTab(tabId);
}

function switchTab(tabId) {
  document.querySelectorAll('webview').forEach(wv => wv.style.display = 'none');
  document.getElementById(tabId).style.display = 'block';
}

function shareTab() {
  const activeWebview = document.querySelector('webview[style*="block"]');
  if (activeWebview) {
    ipcRenderer.invoke('generate-qr', activeWebview.src).then(path => {
      alert('QR code saved to: ' + path);
    });
  }
}

function summarizeTab() {
  ipcRenderer.invoke('summarize-page').then(summary => {
    const box = document.getElementById('summary-box');
    box.textContent = summary;
    box.style.display = 'block';
  });
}

function switchProfile() {
  const select = document.getElementById('profile-select');
  currentProfile = select.value;
  alert('Switched to profile: ' + currentProfile);
}


function handleSearchInput() {
  const input = document.getElementById('search');
  let value = input.value.trim();
  if (!value) return;
  // If not a valid URL, treat as search
  if (!/^https?:\/\//i.test(value)) {
    value = 'https://www.google.com/search?q=' + encodeURIComponent(value);
  }
  addTab(value);
}

window.addEventListener('DOMContentLoaded', () => {
  const settings = JSON.parse(fs.readFileSync(settingsPath));
  // Set default homepage to Google if not set
  addTab(settings.homepage || 'https://www.google.com');
  const goBtn = document.getElementById('go-btn');
  const searchInput = document.getElementById('search');
  goBtn.addEventListener('click', handleSearchInput);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleSearchInput();
    }
  });
});
