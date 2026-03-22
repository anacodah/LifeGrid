// LifeGrid Analytics JavaScript

class Analytics {
  constructor() {
    this.habits = this.loadHabits();
    this.init();
  }

  init() {
    // Prevent the browser from restoring scroll position on reload
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    this.calculateStats();
    this.renderCharts();
  }

  loadHabits() {
    const habits = localStorage.getItem('lifeGridHabits');
    return habits ? JSON.parse(habits) : [];
  }

  calculateStats() {
    const totalHabits = this.habits.length;
    const activeHabits = this.habits.filter(h => h.completed).length;
    const longestStreak = Math.max(...this.habits.map(h => h.streak), 0);
    const avgCompletion = totalHabits > 0 ? Math.round((activeHabits / totalHabits) * 100) : 0;

    document.getElementById('totalHabits').textContent = totalHabits;
    document.getElementById('activeHabits').textContent = activeHabits;
    document.getElementById('longestStreak').textContent = longestStreak;
    document.getElementById('avgCompletion').textContent = `${avgCompletion}%`;
  }

  renderCharts() {
    this.renderStreaksChart();
    this.renderCompletionChart();
    this.renderWeeklyChart();
  }

  renderStreaksChart() {
    const ctx = document.getElementById('streaksChart').getContext('2d');

    const habitNames = this.habits.map(h => h.name.length > 15 ? h.name.substring(0, 15) + '...' : h.name);
    const streaks = this.habits.map(h => h.streak);

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: habitNames,
        datasets: [{
          label: 'Current Streak',
          data: streaks,
          backgroundColor: 'rgba(244, 169, 168, 0.8)',
          borderColor: 'rgba(244, 169, 168, 1)',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });
  }

  renderCompletionChart() {
    const ctx = document.getElementById('completionChart').getContext('2d');

    // Generate last 7 days
    const days = [];
    const completionRates = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();

      days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));

      // Calculate completion rate for this day
      // For now, we'll use a simple calculation based on current completion status
      // In a real app, you'd store historical data
      const rate = this.habits.length > 0 ?
        Math.round((this.habits.filter(h => h.completed).length / this.habits.length) * 100) : 0;
      completionRates.push(rate);
    }

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          label: 'Completion Rate',
          data: completionRates,
          borderColor: 'rgba(168, 213, 186, 1)',
          backgroundColor: 'rgba(168, 213, 186, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: 'rgba(168, 213, 186, 1)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: function (value) {
                return value + '%';
              }
            }
          }
        }
      }
    });
  }

  renderWeeklyChart() {
    const ctx = document.getElementById('weeklyChart').getContext('2d');

    // Get current day of week (0 = Sunday, 1 = Monday, etc.)
    const today = new Date().getDay();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Initialize with 0s for all days
    const completed = [0, 0, 0, 0, 0, 0, 0];

    // Set today's completion count
    const todayCompleted = this.habits.filter(h => h.completed).length;
    completed[today] = todayCompleted;

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [{
          label: 'Completed',
          data: completed,
          backgroundColor: 'rgba(255, 214, 201, 0.8)',
          borderColor: 'rgba(255, 214, 201, 1)',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: Math.max(this.habits.length || 1, todayCompleted + 1),
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });
  }
}

// Initialize analytics when page loads
document.addEventListener('DOMContentLoaded', () => {
  new Analytics();
});