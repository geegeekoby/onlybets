// ==========================================================================
// BETSONLY - UI Components
// ==========================================================================

import { formatOdds } from '../utils/helpers.js';

export class UIComponents {
  constructor() {
    this.betSlip = [];
    this.oddsFormat = 'decimal';
  }
  
  updateOddsFormat(format) {
    this.oddsFormat = format;
    // Re-render all odds displays
    document.querySelectorAll('[data-odds]').forEach(el => {
      const odds = parseFloat(el.dataset.odds);
      if (!isNaN(odds)) {
        el.textContent = this.formatOdds(odds);
      }
    });
  }
  
  formatOdds(odds) {
    return formatOdds(odds, this.oddsFormat);
  }
  
  openBetSlip() {
    const modal = document.getElementById('bet-slip-modal');
    if (modal) {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      this.renderBetSlip();
    }
  }
  
  closeBetSlip() {
    const modal = document.getElementById('bet-slip-modal');
    if (modal) {
      modal.hidden = true;
      document.body.style.overflow = '';
    }
  }
  
  updateBetSlip(betSlip) {
    this.betSlip = betSlip;
    if (!document.getElementById('bet-slip-modal')?.hidden) {
      this.renderBetSlip();
    }
    this.updateBetSlipBadge();
  }
  
  updateBetSlipBadge() {
    // Update any bet slip badge in header
    const badge = document.querySelector('.bet-slip-badge');
    if (badge) {
      badge.textContent = this.betSlip.length;
      badge.style.display = this.betSlip.length > 0 ? 'flex' : 'none';
    }
  }
  
  renderBetSlip() {
    const body = document.getElementById('bet-slip-body');
    const placeBtn = document.getElementById('place-bet');
    const totalStake = this.betSlip.reduce((sum, b) => sum + (b.stake || 0), 0);
    const hasStakes = this.betSlip.some(b => b.stake > 0);
    
    if (this.betSlip.length === 0) {
      body.innerHTML = `
        <div class="bet-slip-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <h3>Bet slip is empty</h3>
          <p>Add selections from any market</p>
        </div>
      `;
      placeBtn.disabled = true;
      return;
    }
    
    body.innerHTML = this.betSlip.map((bet, index) => `
      <div class="bet-slip-item" data-index="${index}">
        <div class="bet-slip-item-info">
          <div class="bet-slip-item-event">${bet.event}</div>
          <div class="bet-slip-item-selection">${bet.market} • ${bet.selection}</div>
        </div>
        <div class="bet-slip-item-odds">${this.formatOdds(bet.odds)}</div>
        <button class="bet-slip-item-remove" data-index="${index}" aria-label="Remove bet">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    `).join('') + `
      <div class="bet-slip-summary">
        <div class="bet-slip-row">
          <label>Total Stake</label>
          <input type="number" class="bet-slip-stake-input" placeholder="Enter total stake" step="0.5" min="0.5" value="${totalStake || ''}" data-total="true">
        </div>
        ${this.betSlip.map((bet, index) => `
          <div class="bet-slip-row">
            <label>${bet.selection}</label>
            <input type="number" class="bet-slip-stake-input" placeholder="Stake" step="0.5" min="0.5" value="${bet.stake || ''}" data-index="${index}">
          </div>
        `).join('')}
        <div class="bet-slip-row total">
          <span>Total Stake</span>
          <span>${this.formatCurrency(totalStake)}</span>
        </div>
        <div class="bet-slip-row total">
          <span>Potential Return</span>
          <span>${this.formatCurrency(this.calculatePotentialReturn())}</span>
        </div>
      </div>
    `;
    
    // Add event listeners
    body.querySelectorAll('.bet-slip-item-remove').forEach(btn => {
      btn.addEventListener('click', () => this.removeFromBetSlip(parseInt(btn.dataset.index)));
    });
    
    body.querySelectorAll('.bet-slip-stake-input').forEach(input => {
      input.addEventListener('input', () => this.updateStake(input));
    });
    
    placeBtn.disabled = !hasStakes;
  }
  
  removeFromBetSlip(index) {
    this.betSlip.splice(index, 1);
    this.renderBetSlip();
    this.updateBetSlipBadge();
  }
  
  updateStake(input) {
    const index = parseInt(input.dataset.index);
    const stake = parseFloat(input.value) || 0;
    
    if (input.dataset.total) {
      // Distribute evenly
      const perBet = stake / this.betSlip.length;
      this.betSlip.forEach(bet => bet.stake = Math.round(perBet * 100) / 100);
    } else if (index >= 0 && index < this.betSlip.length) {
      this.betSlip[index].stake = stake;
    }
    
    this.renderBetSlip();
  }
  
  calculatePotentialReturn() {
    return this.betSlip.reduce((sum, bet) => {
      if (bet.stake > 0) {
        return sum + bet.stake * bet.odds;
      }
      return sum;
    }, 0);
  }
  
  formatCurrency(value) {
    return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 2 }).format(value);
  }
  
  showToast(title, message, type = 'info', duration = 5000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">
        ${this.getToastIcon(type)}
      </div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" aria-label="Dismiss">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;
    
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
    
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideInRight 0.3s reverse';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
  
  getToastIcon(type) {
    const icons = {
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };
    return icons[type] || icons.info;
  }
  
  // Loading states
  showSkeleton(container, count = 5) {
    container.innerHTML = Array(count).fill(0).map(() => `
      <div class="skeleton" style="height: 80px; border-radius: var(--radius-lg); margin-bottom: var(--space-3);"></div>
    `).join('');
  }
  
  showEmptyState(container, title, message, icon = '') {
    container.innerHTML = `
      <div class="empty-state">
        ${icon ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${icon}</svg>` : ''}
        <h3>${title}</h3>
        <p>${message}</p>
      </div>
    `;
  }
  
  // Formatting helpers
  formatNumber(value) {
    return new Intl.NumberFormat('en-AU').format(value);
  }
  
  formatPercent(value) {
    return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
  }
  
  formatTime(date) {
    return new Date(date).toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });
  }
  
  formatDate(date) {
    return new Date(date).toLocaleDateString('en-AU', { weekday: 'short', month: 'short', day: 'numeric' });
  }
  
  getSportIcon(sport) {
    const icons = {
      soccer: '⚽', afl: '🏈', 'rugby-league': '🏉', 'rugby-union': '🏉',
      basketball: '🏀', tennis: '🎾', cricket: '🏏', racing: '🏇',
      golf: '⛳', boxing: '🥊', mma: '🥋', 'american-football': '🏈',
      baseball: '⚾', hockey: '🏒', esports: '🎮'
    };
    return icons[sport] || '🏆';
  }
  
  getSportColor(sport) {
    const colors = {
      soccer: '#22c55e', afl: '#06b6d4', 'rugby-league': '#ef4444', 'rugby-union': '#dc2626',
      basketball: '#f97316', tennis: '#eab308', cricket: '#14b8a6', racing: '#8b5cf6',
      golf: '#84cc16', boxing: '#f43f5e', mma: '#ec4899', 'american-football': '#3b82f6',
      baseball: '#f97316', hockey: '#06b6d4', esports: '#a855f7'
    };
    return colors[sport] || '#6b7280';
  }
}