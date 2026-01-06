let monthlyChart;
const monthDays = [31, 28, 31, 30, 31, 30];
const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// GENERAL PRODUCTIVITY ROUTINE
const routines = {
    0: [
        "Morning Routine", "Focus Work Slot 1", "Health & Exercise", 
        "Learning / Skills", "Focus Work Slot 2", "Planning / Admin", 
        "Personal Time", "Sleep (7-8 Hours)"
    ]
};

function initChart() {
    const ctx = document.getElementById('monthlyBarChart').getContext('2d');
    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthLabels,
            datasets: [{
                data: [0, 0, 0, 0, 0, 0],
                backgroundColor: '#00ff88',
                borderRadius: 5,
                barThickness: 24
            }]
        },
        options: {
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { 
                    beginAtZero: true, max: 100,
                    ticks: { color: '#94a3b8', stepSize: 25, callback: v => v + '%' },
                    grid: { color: 'rgba(148, 163, 184, 0.1)' } 
                },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
        }
    });
    updateMonthlyAverages();
}

function render() {
    const mIdx = parseInt(document.getElementById('month-picker').value);
    const daysCount = monthDays[mIdx];
    const currentRoutine = routines[mIdx] || routines[0];
    
    // Header
    document.getElementById('table-head').innerHTML = '<th>Tasks</th>' + 
        Array.from({length: daysCount}, (_, i) => {
            const d = i + 1;
            const dayName = dayNames[new Date(2026, mIdx, d).getDay()];
            return `<th>${d}<br><small>${dayName}</small></th>`;
        }).join('');

    // Body
    let bodyHtml = '';
    currentRoutine.forEach(task => {
        bodyHtml += `<tr><td>${task}</td>`;
        for (let d = 1; d <= daysCount; d++) {
            const key = `pt-26-m${mIdx}-d${d}-${task.replace(/\s/g, '')}`;
            const checked = localStorage.getItem(key) === 'true' ? 'checked' : '';
            bodyHtml += `<td><input type="checkbox" data-day="${d}" onchange="track('${key}', this)" ${checked}></td>`;
        }
        bodyHtml += '</tr>';
    });
    document.getElementById('table-body').innerHTML = bodyHtml;

    // Footer
    let footHtml = '<td>Daily Success %</td>';
    for (let d = 1; d <= daysCount; d++) footHtml += `<td id="score-${d}">0%</td>`;
    document.getElementById('table-foot').innerHTML = footHtml;

    calculateDailyScores();
}

function track(key, el) {
    localStorage.setItem(key, el.checked);
    calculateDailyScores();
    updateMonthlyAverages();
}

function calculateDailyScores() {
    const mIdx = parseInt(document.getElementById('month-picker').length); // dummy call
    const dCount = monthDays[parseInt(document.getElementById('month-picker').value)];
    for (let d = 1; d <= dCount; d++) {
        const boxes = document.querySelectorAll(`input[data-day="${d}"]`);
        const checked = Array.from(boxes).filter(b => b.checked).length;
        const score = boxes.length > 0 ? Math.round((checked / boxes.length) * 100) : 0;
        const cell = document.getElementById(`score-${d}`);
        if (cell) cell.innerText = score + "%";
    }
}

function updateMonthlyAverages() {
    const averages = monthLabels.map((_, m) => {
        let done = 0, total = 0;
        const mRoutine = routines[m] || routines[0];
        for (let d = 1; d <= monthDays[m]; d++) {
            mRoutine.forEach(t => {
                total++;
                if (localStorage.getItem(`pt-26-m${m}-d${d}-${t.replace(/\s/g, '')}`) === 'true') done++;
            });
        }
        return total > 0 ? Math.round((done / total) * 100) : 0;
    });
    monthlyChart.data.datasets[0].data = averages;
    monthlyChart.update();
}

document.getElementById('month-picker').addEventListener('change', render);
window.onload = () => { initChart(); render(); };