document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    const hourHand = document.querySelector(".hour");
    const minuteHand = document.querySelector(".minute");
    const secondHand = document.querySelector(".second");
    const modeSwitch = document.querySelector(".mode-switch");

    const digitalTimeEl = document.querySelector("#digital-time");
    const digitalDateEl = document.querySelector("#digital-date");
    const themeButtons = document.querySelectorAll(".theme-btn");

    // ===== Safe localStorage =====
    function safeGetItem(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    function safeSetItem(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {}
    }

    // ===== Theme =====
    function setTheme(theme) {
        body.dataset.theme = theme;
        safeSetItem("theme", theme);

        themeButtons.forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.theme === theme);
        });
    }

    setTheme(safeGetItem("theme") || "ocean");

    themeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            if (btn.dataset.theme) {
                setTheme(btn.dataset.theme);
            }
        });
    });

    // ===== Dark Mode =====
    if (safeGetItem("mode") === "Dark Mode") {
        body.classList.add("dark");
        modeSwitch.textContent = "Light Mode";
    }

    function toggleDarkMode() {
        const isDarkMode = body.classList.toggle("dark");
        modeSwitch.textContent = isDarkMode ? "Light Mode" : "Dark Mode";
        safeSetItem("mode", isDarkMode ? "Dark Mode" : "Light Mode");
    }

    modeSwitch.addEventListener("click", toggleDarkMode);

    modeSwitch.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleDarkMode();
        }
    });

    // ===== Analog + Digital Clock =====
    let secOffset = 0;
    let minOffset = 0;
    let lastSeconds = -1;
    let lastMinutes = -1;

    function updateTime() {
        const date = new Date();
        const seconds = date.getSeconds();
        const minutes = date.getMinutes();
        const hours = date.getHours() % 12;

        // Handle wrap-around (e.g., 59s -> 0s) to prevent backwards spin
        if (lastSeconds !== -1 && seconds < lastSeconds) secOffset++;
        lastSeconds = seconds;

        if (lastMinutes !== -1 && minutes < lastMinutes) minOffset++;
        lastMinutes = minutes;

        const secToDeg = ((seconds / 60) * 360) + (secOffset * 360);
        const minToDeg = (((minutes + seconds / 60) / 60) * 360) + (minOffset * 360);
        const hrToDeg = ((hours + minutes / 60) / 12) * 360;

        if (secondHand) secondHand.style.transform = `rotate(${secToDeg}deg)`;
        if (minuteHand) minuteHand.style.transform = `rotate(${minToDeg}deg)`;
        if (hourHand) hourHand.style.transform = `rotate(${hrToDeg}deg)`;

        if (digitalTimeEl) {
            digitalTimeEl.textContent = date.toLocaleTimeString();
        }

        if (digitalDateEl) {
            digitalDateEl.textContent = date.toDateString();
        }
    }

    updateTime();
    setInterval(updateTime, 1000);
});