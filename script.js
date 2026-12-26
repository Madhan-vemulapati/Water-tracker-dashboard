/* =====================================
   WATER TRACKER - FINAL JAVASCRIPT
   DAY 18 - DARK MODE
===================================== */

// =====================================
// LOAD SAVED DATA
// =====================================

function loadJSON(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch (error) {
        return fallback;
    }
}

let dailyGoal = Number(localStorage.getItem("dailyGoal")) || 2000;

const today = new Date().toDateString();

const savedDate = localStorage.getItem("waterDate");

let dailyData = loadJSON("waterDailyData", {});
let totalWater = 0;
let waterHistory = [];

if (savedDate === today) {
    totalWater = Number(localStorage.getItem("totalWater")) || 0;
    waterHistory = loadJSON("waterHistory", []);
} else {
    totalWater = Number(dailyData[today]) || 0;
}

// =====================================
// DAY 12 - UPDATE DAILY GOAL
// =====================================

function updateGoal() {
    const input = document.getElementById("goalInput");
    const newGoal = Number(input.value);

    if (!Number.isFinite(newGoal) || newGoal <= 0) {
        alert("Please enter a valid water goal!");
        return;
    }

    dailyGoal = newGoal;

    localStorage.setItem("dailyGoal", dailyGoal);

    input.value = "";

    updateDisplay();

    alert("Daily Goal Updated Successfully!");
}

// =====================================
// UPDATE DASHBOARD
// =====================================

function updateDisplay() {
    document.getElementById("total").innerText =
        totalWater + " ml";

    document.getElementById("goalDisplay").innerText =
        dailyGoal + " ml";

    const percentage = (totalWater / dailyGoal) * 100;
    const progress = Math.min(percentage, 100);

    document.getElementById("progress-bar").style.width =
        progress + "%";

    document.getElementById("percentage").innerText =
        Math.round(percentage) + "% Completed";

    document.getElementById("remaining").innerText =
        "Remaining: " + Math.max(0, dailyGoal - totalWater) + " ml";

    // SAVE DATA

    dailyData[today] = totalWater;

    localStorage.setItem("totalWater", totalWater);
    localStorage.setItem("waterDate", today);

    localStorage.setItem(
        "waterHistory",
        JSON.stringify(waterHistory)
    );

    localStorage.setItem(
        "waterDailyData",
        JSON.stringify(dailyData)
    );

    displayHistory();
    displayWeeklyReport();
    displayMonthlyReport();
}

// =====================================
// ADD WATER
// =====================================

function addWater(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;

    totalWater += amount;

    saveHistory(amount);
    updateDisplay();
}

// =====================================
// CUSTOM WATER
// =====================================

function addCustomWater() {
    const input = document.getElementById("customAmount");
    const amount = Number(input.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid water amount!");
        return;
    }

    totalWater += amount;

    saveHistory(amount);

    input.value = "";

    updateDisplay();
}

// =====================================
// SAVE WATER HISTORY
// =====================================

function saveHistory(amount) {
    const currentTime = new Date().toLocaleTimeString();

    waterHistory.unshift({
        amount: amount,
        time: currentTime
    });
}

// =====================================
// DAY 13 - DISPLAY HISTORY
// =====================================

function displayHistory() {
    const historyList = document.getElementById("historyList");

    if (!historyList) return;

    historyList.innerHTML = "";

    if (waterHistory.length === 0) {
        historyList.innerHTML =
            "<p>No water intake recorded yet.</p>";
        return;
    }

    waterHistory.forEach(function(entry, index) {
        const item = document.createElement("div");

        const details = document.createElement("p");

        details.innerText =
            entry.amount + " ml - " + entry.time;

        const editButton = document.createElement("button");

        editButton.innerText = "Edit";

        editButton.onclick = function() {
            editHistory(index);
        };

        const deleteButton = document.createElement("button");

        deleteButton.innerText = "Delete";
        deleteButton.style.background = "#d9534f";

        deleteButton.onclick = function() {
            deleteHistory(index);
        };

        item.appendChild(details);
        item.appendChild(editButton);
        item.appendChild(deleteButton);

        historyList.appendChild(item);
    });
}

// =====================================
// DAY 13 - EDIT HISTORY
// =====================================

function editHistory(index) {
    if (!waterHistory[index]) return;

    const oldAmount = Number(waterHistory[index].amount);

    const input = prompt(
        "Enter new water amount in ml:",
        oldAmount
    );

    if (input === null) return;

    const newAmount = Number(input);

    if (!Number.isFinite(newAmount) || newAmount <= 0) {
        alert("Please enter a valid water amount!");
        return;
    }

    totalWater = totalWater - oldAmount + newAmount;

    waterHistory[index].amount = newAmount;

    updateDisplay();

    alert("Water History Updated Successfully!");
}

// =====================================
// DAY 13 - DELETE HISTORY
// =====================================

function deleteHistory(index) {
    if (!waterHistory[index]) return;

    const confirmDelete = confirm(
        "Do you want to delete this water entry?"
    );

    if (!confirmDelete) return;

    const deletedAmount = Number(waterHistory[index].amount);

    totalWater -= deletedAmount;

    waterHistory.splice(index, 1);

    updateDisplay();

    alert("Water Entry Deleted Successfully!");
}

// =====================================
// RESET WATER
// =====================================

function resetWater() {
    const confirmReset = confirm(
        "Do you want to reset today's water intake?"
    );

    if (!confirmReset) return;

    totalWater = 0;
    waterHistory = [];

    updateDisplay();
}

// =====================================
// WEEKLY WATER REPORT
// =====================================

function displayWeeklyReport() {
    const report = document.getElementById("weekly-report");

    const weeklyTotalElement =
        document.getElementById("weekly-total");

    const weeklyAverageElement =
        document.getElementById("weekly-average");

    if (!report || !weeklyTotalElement || !weeklyAverageElement) {
        return;
    }

    report.innerHTML = "";

    let weeklyTotal = 0;

    for (let i = 6; i >= 0; i--) {
        const date = new Date();

        date.setDate(date.getDate() - i);

        const dateKey = date.toDateString();

        const dayWater = Number(dailyData[dateKey]) || 0;

        weeklyTotal += dayWater;

        const dayName = date.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const row = document.createElement("div");

        row.style.margin = "12px 0";

        const label = document.createElement("p");

        label.innerText = dayName + " - " + dayWater + " ml";

        const barContainer = document.createElement("div");

        barContainer.style.background = "#dceef5";
        barContainer.style.height = "12px";
        barContainer.style.borderRadius = "10px";
        barContainer.style.overflow = "hidden";

        const bar = document.createElement("div");

        const percentage =
            Math.min((dayWater / dailyGoal) * 100, 100);

        bar.style.width = percentage + "%";
        bar.style.height = "12px";
        bar.style.background = "#0789b5";
        bar.style.borderRadius = "10px";

        barContainer.appendChild(bar);

        row.appendChild(label);
        row.appendChild(barContainer);

        report.appendChild(row);
    }

    const weeklyAverage = Math.round(weeklyTotal / 7);

    weeklyTotalElement.innerText =
        "Weekly Total: " + weeklyTotal + " ml";

    weeklyAverageElement.innerText =
        "Daily Average: " + weeklyAverage + " ml";
}

// =====================================
// MONTHLY WATER REPORT
// =====================================

function displayMonthlyReport() {
    const report = document.getElementById("monthlyReport");

    const totalElement =
        document.getElementById("monthlyTotal");

    const averageElement =
        document.getElementById("monthlyAverage");

    if (!report || !totalElement || !averageElement) return;

    report.innerHTML = "";

    let monthlyTotal = 0;

    const currentDate = new Date();

    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    const daysPassed = currentDate.getDate();

    for (const dateKey in dailyData) {
        const savedDate = new Date(dateKey);

        if (
            savedDate.getMonth() === currentMonth &&
            savedDate.getFullYear() === currentYear
        ) {
            monthlyTotal += Number(dailyData[dateKey]) || 0;
        }
    }

    const monthName = currentDate.toLocaleString(
        "en-US",
        { month: "long" }
    );

    const heading = document.createElement("h3");

    heading.innerText = monthName + " Report";

    report.appendChild(heading);

    totalElement.innerText =
        "Monthly Total: " + monthlyTotal + " ml";

    const average = Math.round(monthlyTotal / daysPassed);

    averageElement.innerText =
        "Daily Average: " + average + " ml";
}

// =====================================
// DAY 11 - WATER REMINDER
// =====================================

let reminderTimer = null;

function startReminder() {
    if (reminderTimer !== null) {
        alert("Reminder is already running!");
        return;
    }

    if ("Notification" in window) {
        Notification.requestPermission().catch(function() {
            // Browser notification permission was not granted.
        });
    }

    reminderTimer = setInterval(function() {
        alert("💧 Time to drink water! Stay hydrated!");

        if (
            "Notification" in window &&
            Notification.permission === "granted"
        ) {
            new Notification("Water Reminder 💧", {
                body: "Drink some water and stay healthy!"
            });
        }
    }, 60 * 60 * 1000);

    document.getElementById("reminderStatus").innerText =
        "Reminder Started! You will be reminded every 1 hour.";

    alert("Water Reminder Started Successfully!");
}

function stopReminder() {
    if (reminderTimer !== null) {
        clearInterval(reminderTimer);
        reminderTimer = null;
    }

    document.getElementById("reminderStatus").innerText =
        "Reminder is stopped.";

    alert("Water Reminder Stopped!");
}

// =====================================
// DAY 18 - DARK MODE
// =====================================

// LOAD SAVED THEME

function applySavedTheme() {
    const savedTheme = localStorage.getItem("waterTheme");

    const themeButton =
        document.getElementById("themeToggle");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");

        themeButton.innerText = "☀️ Light Mode";
    } else {
        document.body.classList.remove("dark-mode");

        themeButton.innerText = "🌙 Dark Mode";
    }
}

// TOGGLE DARK / LIGHT MODE

function toggleTheme() {
    const themeButton =
        document.getElementById("themeToggle");

    document.body.classList.toggle("dark-mode");

    const isDarkMode =
        document.body.classList.contains("dark-mode");

    if (isDarkMode) {
        localStorage.setItem("waterTheme", "dark");

        themeButton.innerText = "☀️ Light Mode";
    } else {
        localStorage.setItem("waterTheme", "light");

        themeButton.innerText = "🌙 Dark Mode";
    }
}

// =====================================
// INITIAL DISPLAY
// =====================================

applySavedTheme();
updateDisplay();