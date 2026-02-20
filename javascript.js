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

    // ===== Starfield Text Effect =====
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.zIndex = "-1";
    canvas.style.pointerEvents = "none";
    document.body.appendChild(canvas);

    let particles = [];

    function initStars() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        particles = [];

        const text = "mein schatz";
        const fontSize = Math.min(window.innerWidth / 8, 120);
        ctx.font = `bold ${fontSize}px "Poppins", sans-serif`;
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // Draw text to get pixel data
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Create particles from text pixels
        for (let y = 0; y < canvas.height; y += 4) {
            for (let x = 0; x < canvas.width; x += 4) {
                const alpha = imageData.data[(y * canvas.width + x) * 4 + 3];
                if (alpha > 128) {
                    particles.push({
                        x: x,
                        y: y,
                        size: Math.random() * 2,
                        alpha: Math.random()
                    });
                }
            }
        }
    }

function animateStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const theme = document.body.dataset.theme;
        let baseHue = 200; // Default ocean
        if (theme === "sunset") baseHue = 30;
        else if (theme === "forest") baseHue = 130;
        else if (theme === "ocean") baseHue = 200;

        const time = Date.now() * 0.003;

        particles.forEach(p => {
            // Twinkle effect
            p.alpha += (Math.random() - 0.5) * 0.1;
            if (p.alpha < 0.2) p.alpha = 0.2;
            if (p.alpha > 1) p.alpha = 1;

            // Dynamic color based on theme
            const hue = baseHue + Math.sin(time + p.x * 0.02) * 30;
            ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
        requestAnimationFrame(animateStars);
    }

    // Wait for font to load slightly or just run
    document.fonts.ready.then(() => {
        initStars();
        animateStars();
    });

    window.addEventListener("resize", initStars);
});