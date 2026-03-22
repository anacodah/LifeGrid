// LifeGrid Quest / Gamification helpers

class LifeGridQuest {
  constructor() {
    this.characters = [
      { id: 'bunny', name: 'Bunny', emoji: '🐰', color: '#FFD6C9' },
      { id: 'kitty', name: 'Kitty', emoji: '🐱', color: '#F4A9A8' },
      { id: 'panda', name: 'Panda', emoji: '🐼', color: '#A8D5BA' },
      { id: 'fox', name: 'Fox', emoji: '🦊', color: '#F4978E' },
      { id: 'unicorn', name: 'Unicorn', emoji: '🦄', color: '#D6B4FF' }
    ];

    this.points = this.loadPoints();
    this.character = this.loadCharacter();
    this.habits = this.loadHabits();

    this.init();
  }

  init() {
    // Prevent the browser from restoring scroll position on reload
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    window.scrollTo(0, 0);
    this.renderStatus();
    this.renderCharacters();
    this.renderBadges();
  }

  loadPoints() {
    return Number(localStorage.getItem('lifeGridPoints') || 0);
  }

  savePoints() {
    localStorage.setItem('lifeGridPoints', String(this.points));
  }

  loadCharacter() {
    return localStorage.getItem('lifeGridCharacter');
  }

  saveCharacter() {
    if (this.character) {
      localStorage.setItem('lifeGridCharacter', this.character);
    }
  }

  loadHabits() {
    const habits = localStorage.getItem('lifeGridHabits');
    return habits ? JSON.parse(habits) : [];
  }

  setCharacter(id) {
    this.character = id;
    this.saveCharacter();
    this.renderStatus();
    this.renderCharacters();
  }

  getCharacter(id) {
    return this.characters.find(c => c.id === id) || { name: 'Unknown', emoji: '❓', color: '#E9DED3' };
  }

  renderStatus() {
    const pointsEl = document.getElementById('points-value');
    const charEl = document.getElementById('character-value');

    if (pointsEl) pointsEl.textContent = String(this.points);
    if (charEl) {
      const selected = this.character ? this.getCharacter(this.character) : null;
      charEl.textContent = selected ? selected.name : 'None';
    }
  }

  renderCharacters() {
    const grid = document.getElementById('character-grid');
    if (!grid) return;

    grid.innerHTML = '';

    this.characters.forEach(character => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `character-card ${this.character === character.id ? 'selected' : ''}`;
      card.style.setProperty('--card-color', character.color);
      card.innerHTML = `
        <div class="character-emoji">${character.emoji}</div>
        <div class="character-name">${character.name}</div>
      `;
      card.addEventListener('click', () => this.setCharacter(character.id));
      grid.appendChild(card);
    });
  }

  computeStats() {
    const habits = this.habits || [];
    const totalHabits = habits.length;
    const totalCompletions = habits.reduce((sum, h) => sum + (h.totalCompletions || 0), 0);
    const maxStreak = habits.reduce((max, h) => Math.max(max, h.streak || 0), 0);

    return { totalHabits, totalCompletions, maxStreak };
  }

  renderBadges() {
    const grid = document.getElementById('badge-grid');
    if (!grid) return;

    const { totalHabits, totalCompletions, maxStreak } = this.computeStats();

    const badges = [
      {
        id: 'first-habit',
        title: 'First Steps',
        description: 'Create your first habit',
        unlocked: totalHabits > 0
      },
      {
        id: 'streak-starter',
        title: 'Streak Starter',
        description: 'Reach a 3-day streak',
        unlocked: maxStreak >= 3
      },
      {
        id: 'habit-hero',
        title: 'Habit Hero',
        description: 'Reach a 7-day streak',
        unlocked: maxStreak >= 7
      },
      {
        id: 'points-collector',
        title: 'Points Collector',
        description: 'Earn 100 points',
        unlocked: this.points >= 100
      },
      {
        id: 'consistency-champ',
        title: 'Consistency Champ',
        description: 'Complete 30 habits',
        unlocked: totalCompletions >= 30
      }
    ];

    grid.innerHTML = '';

    badges.forEach(badge => {
      const card = document.createElement('div');
      card.className = `badge-card ${badge.unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <div class="badge-title">${badge.title}</div>
        <div class="badge-desc">${badge.description}</div>
        <div class="badge-state">${badge.unlocked ? 'Unlocked' : 'Locked'}</div>
      `;
      grid.appendChild(card);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new LifeGridQuest();
});
