(function () {
  "use strict";

  const MODE_C_TO_F = "c-to-f";
  const MODE_F_TO_C = "f-to-c";
  const NUMERIC_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

  const input = document.getElementById("temperature-input");
  const inputShell = document.getElementById("input-shell");
  const inputLabel = document.getElementById("input-label");
  const inputUnit = document.getElementById("input-unit");
  const fromUnitName = document.getElementById("from-unit-name");
  const fromUnitSymbol = document.getElementById("from-unit-symbol");
  const toUnitName = document.getElementById("to-unit-name");
  const toUnitSymbol = document.getElementById("to-unit-symbol");
  const swapButton = document.getElementById("swap-button");
  const resultLabel = document.getElementById("result-label");
  const resultValue = document.getElementById("result-value");
  const resultUnit = document.getElementById("result-unit");
  const formulaLine = document.getElementById("formula-line");
  const presetButtons = Array.from(document.querySelectorAll(".preset-button"));

  let mode = MODE_C_TO_F;

  function parseTemperature(raw) {
    const trimmed = raw.trim();
    if (trimmed === "") {
      return { state: "empty", value: null };
    }
    if (!NUMERIC_PATTERN.test(trimmed)) {
      return { state: "invalid", value: null };
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      return { state: "invalid", value: null };
    }
    return { state: "valid", value: parsed === 0 ? 0 : parsed };
  }

  function roundOneDecimal(value) {
    const sign = value < 0 ? -1 : 1;
    const rounded = sign * (Math.round((Math.abs(value) + Number.EPSILON) * 10) / 10);
    return rounded === 0 ? 0 : rounded;
  }

  function formatInputForFormula(value) {
    if (value === 0) {
      return "0";
    }
    return String(value);
  }

  function convert(value, currentMode) {
    if (currentMode === MODE_C_TO_F) {
      return (value * 9) / 5 + 32;
    }
    return ((value - 32) * 5) / 9;
  }

  function updateUnitLabels() {
    const isCtoF = mode === MODE_C_TO_F;
    const fromName = isCtoF ? "Celsius" : "Fahrenheit";
    const toName = isCtoF ? "Fahrenheit" : "Celsius";
    const fromSymbol = isCtoF ? "°C" : "°F";
    const toSymbol = isCtoF ? "°F" : "°C";

    fromUnitName.textContent = fromName;
    fromUnitSymbol.textContent = "(" + fromSymbol + ")";
    toUnitName.textContent = toName;
    toUnitSymbol.textContent = "(" + toSymbol + ")";
    inputLabel.textContent = "Temperature in " + fromName;
    inputUnit.textContent = fromSymbol;
    resultLabel.textContent = toName;
    resultUnit.textContent = toSymbol;
    swapButton.classList.toggle("is-swapped", !isCtoF);
  }

  function updatePresets(parsedResult) {
    const isCtoF = mode === MODE_C_TO_F;
    presetButtons.forEach(function (button) {
      const presetValue = Number(button.dataset.celsius);
      const isActive =
        isCtoF &&
        parsedResult.state === "valid" &&
        parsedResult.value === presetValue;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function render() {
    updateUnitLabels();
    const parsed = parseTemperature(input.value);
    const isCtoF = mode === MODE_C_TO_F;

    inputShell.classList.toggle("is-invalid", parsed.state === "invalid");
    input.setAttribute("aria-invalid", parsed.state === "invalid" ? "true" : "false");

    if (parsed.state !== "valid") {
      resultValue.textContent = "—";
      resultValue.classList.add("is-empty");
      resultUnit.classList.add("is-hidden");
      formulaLine.textContent = isCtoF
        ? "°F = (°C × 9/5) + 32"
        : "°C = (°F − 32) × 5/9";
      updatePresets(parsed);
      return;
    }

    const converted = roundOneDecimal(convert(parsed.value, mode));
    const formattedResult = converted.toFixed(1);
    const formattedInput = formatInputForFormula(parsed.value);

    resultValue.textContent = formattedResult;
    resultValue.classList.remove("is-empty");
    resultUnit.classList.remove("is-hidden");

    formulaLine.textContent = isCtoF
      ? "(" + formattedInput + " × 9/5) + 32 = " + formattedResult + " °F"
      : "(" + formattedInput + " − 32) × 5/9 = " + formattedResult + " °C";

    updatePresets(parsed);
  }

  input.addEventListener("input", render);

  // Allow keyboard arrow keys to nudge valid temperatures smoothly.
  input.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
      return;
    }
    const parsed = parseTemperature(input.value);
    if (parsed.state === "invalid") {
      return;
    }
    event.preventDefault();
    const step = event.shiftKey ? 0.1 : 1;
    const base = parsed.state === "valid" ? parsed.value : 0;
    const delta = event.key === "ArrowUp" ? step : -step;
    const next = roundOneDecimal(base + delta);
    input.value = step < 1 ? next.toFixed(1) : String(next);
    render();
  });

  swapButton.addEventListener("click", function () {
    mode = mode === MODE_C_TO_F ? MODE_F_TO_C : MODE_C_TO_F;
    render();
    input.focus();
  });

  presetButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      mode = MODE_C_TO_F;
      input.value = button.dataset.celsius;
      render();
      input.focus();
    });
  });

  render();
})();
