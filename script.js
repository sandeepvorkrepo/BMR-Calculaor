// File: script.js
// Body Fat + BMR Calculator by Sandeep

(function () {
    // ====== BODY FAT CALCULATOR ======
    const sexRadios = document.getElementsByName("sex");
    const hipRow = document.getElementById("hip-row");
    const calcBtn = document.getElementById("calc");
    const resetBtn = document.getElementById("reset");
    const copyBtn = document.getElementById("copy");
    const saveBtn = document.getElementById("save");
    const results = document.getElementById("results");

    // Show/Hide hip input based on gender
    function getSex() {
        return Array.from(sexRadios).find((r) => r.checked).value;
    }

    Array.from(sexRadios).forEach((r) =>
        r.addEventListener("change", () => {
            hipRow.style.display = getSex() === "female" ? "block" : "none";
        })
    );

    // Show alert
    function showError(msg) {
        alert(msg);
    }

    // Calculate Body Fat %
    function calculateBodyFat() {
        const sex = getSex();
        const age = Number(document.getElementById("age").value);
        const height = Number(document.getElementById("height").value);
        const weight = Number(document.getElementById("weight").value);
        const neck = Number(document.getElementById("neck").value);
        const waist = Number(document.getElementById("waist").value);
        const hip = Number(document.getElementById("hip").value);

        if (!height || !weight || !neck || !waist) {
            showError("Please fill in height, weight, neck and waist.");
            return;
        }

        if (sex === "female" && !hip) {
            showError("Please enter hip measurement for females.");
            return;
        }

        let density;
        try {
            if (sex === "male") {
                const v = waist - neck;
                if (v <= 0) throw new Error("Waist must be larger than neck.");
                density =
                    1.0324 - 0.19077 * Math.log10(v) + 0.15456 * Math.log10(height);
            } else {
                const v = waist + hip - neck;
                if (v <= 0) throw new Error("Waist + hip must be larger than neck.");
                density =
                    1.29579 - 0.35004 * Math.log10(v) + 0.22100 * Math.log10(height);
            }
        } catch (err) {
            showError(err.message || "Invalid measurements");
            return;
        }

        const bodyFat = 495 / density - 450;
        const bfPct = Math.max(0, bodyFat);

        const heightM = height / 100;
        const bmi = weight / (heightM * heightM);
        const leanMass = weight * (1 - bfPct / 100);
        const category = categorizeBF(bfPct, sex);

        document.getElementById("bf-percent").textContent = bfPct.toFixed(1) + " %";
        document.getElementById("bf-category").textContent = category;
        document.getElementById("bmi").textContent = bmi.toFixed(1);
        document.getElementById("lean-mass").textContent = leanMass.toFixed(1) + " kg";

        results.style.display = "block";
    }

    // Categorize Body Fat %
    function categorizeBF(pct, sex) {
        if (isNaN(pct)) return "—";
        const p = pct;
        if (sex === "male") {
            if (p < 6) return "Essential Fat";
            if (p < 14) return "Athletes";
            if (p < 18) return "Fitness";
            if (p < 25) return "Average";
            return "Obese";
        } else {
            if (p < 14) return "Essential Fat";
            if (p < 21) return "Athletes";
            if (p < 25) return "Fitness";
            if (p < 32) return "Average";
            return "Obese";
        }
    }

    calcBtn.addEventListener("click", calculateBodyFat);

    resetBtn.addEventListener("click", () => {
        document.getElementById("bf-form").reset();
        hipRow.style.display = getSex() === "female" ? "block" : "none";
        results.style.display = "none";
    });

    // ====== BMR CALCULATOR ======
    const bmrCalcBtn = document.getElementById("bmr-calc");
    const bmrResetBtn = document.getElementById("bmr-reset");

    function getBmrSex() {
        return document.querySelector('input[name="bmr-sex"]:checked').value;
    }

    function calculateBMR() {
        const weight = Number(document.getElementById("bmr-weight").value);
        const height = Number(document.getElementById("bmr-height").value);
        const age = Number(document.getElementById("bmr-age").value);
        const sex = getBmrSex();
        const activity = Number(document.getElementById("activity").value);

        if (!weight || !height || !age) {
            showError("Please fill all BMR fields.");
            return;
        }

        let bmr;
        if (sex === "male") {
            bmr = 10 * weight + 6.25 * height - 5 * age + 5;
        } else {
            bmr = 10 * weight + 6.25 * height - 5 * age - 161;
        }

        const maintain = bmr * activity;
        const lose = maintain - 500;
        const gain = maintain + 500;

        document.getElementById("bmr-result").textContent = bmr.toFixed(0);
        document.getElementById("maintain-cal").textContent = maintain.toFixed(0);
        document.getElementById("loss-cal").textContent = lose.toFixed(0);
        document.getElementById("gain-cal").textContent = gain.toFixed(0);

        results.style.display = "block";
    }

    bmrCalcBtn.addEventListener("click", calculateBMR);

    bmrResetBtn.addEventListener("click", () => {
        document.getElementById("bmr-form").reset();
        results.style.display = "none";
    });

    // ====== COPY & SAVE RESULTS ======
    copyBtn.addEventListener("click", () => {
        const txt = `Body Fat: ${document.getElementById("bf-percent").textContent}
Category: ${document.getElementById("bf-category").textContent}
BMI: ${document.getElementById("bmi").textContent}
Lean Mass: ${document.getElementById("lean-mass").textContent}
BMR: ${document.getElementById("bmr-result").textContent} kcal/day
Maintenance: ${document.getElementById("maintain-cal").textContent} kcal/day`;
        navigator.clipboard
            ?.writeText(txt)
            .then(() => alert("✅ Results copied to clipboard!"))
            .catch(() => showError("Clipboard access blocked by browser."));
    });

    saveBtn.addEventListener("click", () => {
        const text = `Body Fat & BMR Calculator Results

Body Fat: ${document.getElementById("bf-percent").textContent}
Category: ${document.getElementById("bf-category").textContent}
BMI: ${document.getElementById("bmi").textContent}
Lean Mass: ${document.getElementById("lean-mass").textContent}
BMR: ${document.getElementById("bmr-result").textContent} kcal/day
Maintenance Calories: ${document.getElementById("maintain-cal").textContent} kcal/day
Weight Loss Goal: ${document.getElementById("loss-cal").textContent} kcal/day
Weight Gain Goal: ${document.getElementById("gain-cal").textContent} kcal/day
`;

        const blob = new Blob([text], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "fitness-results.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    });
})();
