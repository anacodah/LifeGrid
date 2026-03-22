// Kawaii Habit Tracker JavaScript

class HabitTracker {
  constructor() {
    this.habits = this.loadHabits();
    this.points = this.loadPoints();
    this.init();
  }

  init() {
    // Prevent the browser from restoring scroll position on reload
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    window.scrollTo(0, 0);
    this.renderHabits();
    this.updatePointsDisplay();
    this.bindEvents();
  }

  loadHabits() {
    const habits = localStorage.getItem('lifeGridHabits');
    const parsed = habits ? JSON.parse(habits) : [];
    return parsed.map(habit => ({
      ...habit,
      totalCompletions: habit.totalCompletions ?? 0
    }));
  }

  saveHabits() {
    localStorage.setItem('lifeGridHabits', JSON.stringify(this.habits));
  }

  loadPoints() {
    return Number(localStorage.getItem('lifeGridPoints') || 0);
  }

  savePoints() {
    localStorage.setItem('lifeGridPoints', String(this.points));
  }

  addPoints(amount) {
    this.points = Math.max(0, this.points + amount);
    this.savePoints();
    this.updatePointsDisplay();
  }

  updatePointsDisplay() {
    const pointsEl = document.getElementById('points-value');
    if (pointsEl) {
      pointsEl.textContent = String(this.points);
    }
  }

  bindEvents() {
    const addBtn = document.getElementById('add-habit-btn');
    const input = document.getElementById('habit-input');

    addBtn.addEventListener('click', () => this.addHabit());
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.addHabit();
      }
    });
  }

  addHabit() {
    const input = document.getElementById('habit-input');
    const habitName = input.value.trim();

    if (habitName) {
      const habit = {
        id: Date.now(),
        name: habitName,
        completed: false,
        streak: 0,
        lastCompleted: null
      };

      this.habits.push(habit);
      this.saveHabits();
      this.renderHabits();
      input.value = '';
    }
  }

  toggleHabit(id) {
    const habit = this.habits.find(h => h.id === id);
    if (habit) {
      const prevLastCompleted = habit.lastCompleted;
      habit.completed = !habit.completed;

      const today = new Date();
      const todayStr = today.toDateString();

      if (habit.completed) {
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        // If completed yesterday, increment streak; otherwise reset to 1
        if (habit.lastCompleted === yesterdayStr) {
          habit.streak += 1;
        } else {
          habit.streak = 1;
        }

        habit.lastCompleted = todayStr;

        // Award points once per day per habit
        if (habit.pointsAwardedDate !== todayStr) {
          habit.totalCompletions = (habit.totalCompletions || 0) + 1;
          this.addPoints(10);
          habit.pointsAwardedDate = todayStr;
        }
      } else {
        // Reset streak when unchecking
        habit.streak = 0;
        habit.lastCompleted = null;

        // Decrement points if they were awarded today
        if (habit.pointsAwardedDate === todayStr) {
          this.addPoints(-10);  // Subtract points
          habit.pointsAwardedDate = null;
        }
      }

      this.saveHabits();
      this.renderHabits();
    }
  }

  deleteHabit(id) {
    this.habits = this.habits.filter(h => h.id !== id);
    this.saveHabits();
    this.renderHabits();
  }

  renderHabits() {
    const container = document.getElementById('habits-container');
    container.innerHTML = '';

    if (this.habits.length === 0) {
      container.innerHTML = `
                <div class="habit-card empty-state">
                    <div class="empty-illustration"></div>
                    <p class="empty-message">No habits yet! Add your first cute habit above ✨</p>
                    <p class="empty-submessage">Every great journey starts with a single step! 💕</p>
                </div>
            `;
      return;
    }

    this.habits.forEach(habit => {
      const habitCard = document.createElement('div');
      habitCard.className = 'habit-card';

      habitCard.innerHTML = `
                <span class="habit-name">${habit.name}</span>
                <div class="habit-actions">
                    <div class="habit-checkbox ${habit.completed ? 'checked' : ''}"
                         onclick="habitTracker.toggleHabit(${habit.id})"></div>
                    <span class="streak-counter">🔥 <strong>${habit.streak}</strong> day streak</span>
                    <button class="btn-delete" onclick="habitTracker.deleteHabit(${habit.id})">×</button>
                </div>
            `;

      container.appendChild(habitCard);
    });
  }
}

// Initialize the app
const habitTracker = new HabitTracker();