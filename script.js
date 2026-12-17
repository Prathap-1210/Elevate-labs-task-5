"use strict";

const typeSelect = document.getElementById("calculator-type");
const form = document.getElementById("calculator-form");
const fieldsContainer = document.getElementById("calculator-fields");
const errorElement = document.getElementById("form-error");

const titleElement = document.getElementById("selected-calculator-title");
const iconElement = document.getElementById("calculator-icon");
const descriptionElement = document.getElementById("calculator-description");

const resultHeading = document.getElementById("result-heading");
const resultPrimary = document.getElementById("result-primary");
const resultSummary = document.getElementById("result-summary");
const resultDetails = document.getElementById("result-details");
const explanationElement = document.getElementById(
  "calculation-explanation"
);

document.getElementById("current-year").textContent =
  new Date().getFullYear();

const moneyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

const money = (value) => moneyFormatter.format(value);
const number = (value) => numberFormatter.format(value);

function field(name, label, value, options = {}) {
  return {
    name,
    label,
    value,
    type: options.type || "number",
    min: options.min,
    max: options.max,
    step: options.step || "any",
    hint: options.hint || "",
  };
}

const calculators = {
  emi: {
    title: "EMI calculator",
    icon: "₹",
    description: "Estimate your monthly loan payment and total interest.",
    resultLabel: "Monthly EMI",
    fields: [
      field("principal", "Loan amount (₹)", 500000, { min: 0.01 }),
      field("rate", "Annual interest rate (%)", 10, { min: 0 }),
      field("years", "Loan tenure (years)", 5, { min: 0.01 }),
    ],
  },

  "simple-interest": {
    title: "Simple interest calculator",
    icon: "₹",
    description: "Find interest earned without compounding.",
    resultLabel: "Interest earned",
    fields: [
      field("principal", "Starting amount (₹)", 10000, { min: 0 }),
      field("rate", "Annual interest rate (%)", 8, { min: 0 }),
      field("years", "Time (years)", 2, { min: 0 }),
    ],
  },

  "compound-interest": {
    title: "Compound interest calculator",
    icon: "₹",
    description: "Estimate growth with monthly compounding.",
    resultLabel: "Final amount",
    fields: [
      field("principal", "Starting amount (₹)", 10000, { min: 0 }),
      field("rate", "Annual interest rate (%)", 8, { min: 0 }),
      field("years", "Time (years)", 5, { min: 0 }),
    ],
  },

  savings: {
    title: "Savings goal calculator",
    icon: "₹",
    description: "See how much you need to save each month to reach a goal.",
    resultLabel: "Save each month",
    fields: [
      field("goal", "Savings goal (₹)", 100000, { min: 0.01 }),
      field("current", "Already saved (₹)", 10000, { min: 0 }),
      field("months", "Months available", 12, {
        min: 1,
        step: "1",
      }),
    ],
  },

  discount: {
    title: "Discount calculator",
    icon: "%",
    description: "Calculate a sale price and the amount saved.",
    resultLabel: "Price after discount",
    fields: [
      field("price", "Original price (₹)", 2000, { min: 0 }),
      field("rate", "Discount (%)", 20, { min: 0, max: 100 }),
    ],
  },

  gst: {
    title: "GST calculator",
    icon: "%",
    description: "Add GST to a price that does not yet include tax.",
    resultLabel: "Price including GST",
    fields: [
      field("price", "Price before GST (₹)", 1000, { min: 0 }),
      field("rate", "GST rate (%)", 18, { min: 0 }),
    ],
  },

  tip: {
    title: "Tip and bill split",
    icon: "₹",
    description: "Add a tip and split the total equally.",
    resultLabel: "Each person pays",
    fields: [
      field("bill", "Bill amount (₹)", 1200, { min: 0 }),
      field("rate", "Tip (%)", 10, { min: 0 }),
      field("people", "Number of people", 3, {
        min: 1,
        step: "1",
      }),
    ],
  },

  age: {
    title: "Age calculator",
    icon: "◷",
    description: "Calculate your age on a selected date.",
    resultLabel: "Age",
    fields: [
      field("birth", "Date of birth", "", { type: "date" }),
      field("on", "Calculate age on", "", { type: "date" }),
    ],
  },

  "date-difference": {
    title: "Date difference calculator",
    icon: "◷",
    description: "Count the days between two dates.",
    resultLabel: "Days between dates",
    fields: [
      field("start", "First date", "", { type: "date" }),
      field("end", "Second date", "", { type: "date" }),
    ],
  },

  "time-duration": {
    title: "Time duration calculator",
    icon: "◷",
    description: "Find the elapsed time between two times.",
    resultLabel: "Time elapsed",
    fields: [
      field("start", "Start time", "09:00", { type: "time" }),
      field("end", "End time", "17:30", { type: "time" }),
    ],
  },

  bmi: {
    title: "BMI calculator",
    icon: "♡",
    description: "Calculate body mass index from height and weight.",
    resultLabel: "Your BMI",
    fields: [
      field("weight", "Weight (kg)", 70, { min: 0.01 }),
      field("height", "Height (cm)", 170, { min: 0.01 }),
    ],
  },

  percentage: {
    title: "Percentage calculator",
    icon: "%",
    description: "Find what percentage one number is of another.",
    resultLabel: "Percentage",
    fields: [
      field("part", "Value", 25),
      field("whole", "Total", 200),
    ],
  },

  "percentage-change": {
    title: "Percentage change calculator",
    icon: "%",
    description: "Measure an increase or decrease from an original value.",
    resultLabel: "Percentage change",
    fields: [
      field("old", "Original value", 100),
      field("new", "New value", 125),
    ],
  },

  weight: {
    title: "Weight converter",
    icon: "↔",
    description: "Convert kilograms and pounds.",
    resultLabel: "Converted weight",
    fields: [
      field("value", "Amount", 10, { min: 0 }),
      field("direction", "Conversion", "kg-to-lb", {
        type: "select",
      }),
    ],
    choices: {
      direction: [
        ["kg-to-lb", "Kilograms to pounds"],
        ["lb-to-kg", "Pounds to kilograms"],
      ],
    },
  },

  length: {
    title: "Length converter",
    icon: "↔",
    description: "Convert metres and feet.",
    resultLabel: "Converted length",
    fields: [
      field("value", "Amount", 10, { min: 0 }),
      field("direction", "Conversion", "m-to-ft", {
        type: "select",
      }),
    ],
    choices: {
      direction: [
        ["m-to-ft", "Metres to feet"],
        ["ft-to-m", "Feet to metres"],
      ],
    },
  },

  temperature: {
    title: "Temperature converter",
    icon: "°",
    description: "Convert Celsius and Fahrenheit.",
    resultLabel: "Converted temperature",
    fields: [
      field("value", "Temperature", 25),
      field("direction", "Conversion", "c-to-f", {
        type: "select",
      }),
    ],
    choices: {
      direction: [
        ["c-to-f", "Celsius to Fahrenheit"],
        ["f-to-c", "Fahrenheit to Celsius"],
      ],
    },
  },

  area: {
    title: "Area converter",
    icon: "↔",
    description: "Convert square metres and square feet.",
    resultLabel: "Converted area",
    fields: [
      field("value", "Area", 100, { min: 0 }),
      field("direction", "Conversion", "sqm-to-sqft", {
        type: "select",
      }),
    ],
    choices: {
      direction: [
        ["sqm-to-sqft", "Square metres to square feet"],
        ["sqft-to-sqm", "Square feet to square metres"],
      ],
    },
  },

  speed: {
    title: "Speed converter",
    icon: "↔",
    description: "Convert kilometres per hour and miles per hour.",
    resultLabel: "Converted speed",
    fields: [
      field("value", "Speed", 60, { min: 0 }),
      field("direction", "Conversion", "kmh-to-mph", {
        type: "select",
      }),
    ],
    choices: {
      direction: [
        ["kmh-to-mph", "km/h to mph"],
        ["mph-to-kmh", "mph to km/h"],
      ],
    },
  },

  "fuel-cost": {
    title: "Fuel cost calculator",
    icon: "₹",
    description: "Estimate the fuel cost of a journey.",
    resultLabel: "Estimated fuel cost",
    fields: [
      field("distance", "Journey distance (km)", 250, { min: 0 }),
      field("efficiency", "Vehicle efficiency (km/L)", 15, {
        min: 0.01,
      }),
      field("price", "Fuel price (₹/L)", 100, { min: 0 }),
    ],
  },

  "buy-vs-rent": {
    title: "Buy vs rent calculator",
    icon: "₹",
    description: "Compare buying and renting over the same period.",
    resultLabel: "Lower estimated cost",
    fields: [
      field("purchase", "Purchase price (₹)", 50000, { min: 0 }),
      field("ownMonthly", "Monthly ownership costs (₹)", 500, {
        min: 0,
      }),
      field("rentMonthly", "Monthly rent (₹)", 3000, { min: 0 }),
      field("months", "Time needed (months)", 24, {
        min: 1,
        step: "1",
      }),
      field("resale", "Expected resale value (₹)", 10000, {
        min: 0,
      }),
    ],
  },
};

function addDetail(label, value) {
  const row = document.createElement("div");
  row.className = "result-detail";

  const name = document.createElement("span");
  name.textContent = label;

  const amount = document.createElement("strong");
  amount.textContent = value;

  row.append(name, amount);
  resultDetails.appendChild(row);
}

function showError(message) {
  errorElement.textContent = message;
  errorElement.hidden = false;
}

function clearResult(calculator) {
  resultHeading.textContent = calculator.resultLabel;
  resultPrimary.textContent = "Enter your details";
  resultSummary.textContent =
    "Fill in the fields and select Calculate to see your result.";
  resultDetails.replaceChildren();
  explanationElement.textContent =
    "The calculation method will appear here.";
}

function createField(config, calculator) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";

  const label = document.createElement("label");
  label.htmlFor = config.name;
  label.textContent = config.label;

  let input;

  if (config.type === "select") {
    input = document.createElement("select");

    for (const [value, text] of calculator.choices[config.name]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      input.appendChild(option);
    }
  } else {
    input = document.createElement("input");
    input.type = config.type;

    if (config.type === "number") {
      input.step = config.step;
      if (config.min !== undefined) input.min = config.min;
      if (config.max !== undefined) input.max = config.max;
      input.inputMode = "decimal";
    }
  }

  input.id = config.name;
  input.name = config.name;
  input.value = config.value;
  input.required = true;

  wrapper.append(label, input);

  if (config.hint) {
    const hint = document.createElement("p");
    hint.className = "field-help";
    hint.textContent = config.hint;
    wrapper.appendChild(hint);
  }

  return wrapper;
}

function loadCalculator() {
  const calculator = calculators[typeSelect.value];

  titleElement.textContent = calculator.title;
  iconElement.textContent = calculator.icon;
  descriptionElement.textContent = calculator.description;

  fieldsContainer.replaceChildren();

  for (const config of calculator.fields) {
    fieldsContainer.appendChild(createField(config, calculator));
  }

  errorElement.hidden = true;
  errorElement.textContent = "";
  clearResult(calculator);

  // Age is more useful when its comparison date starts at today.
  if (typeSelect.value === "age") {
    document.getElementById("on").value =
      new Date().toLocaleDateString("en-CA");
  }
}

function readValues(calculator) {
  const values = {};

  for (const config of calculator.fields) {
    const input = document.getElementById(config.name);
    const raw = input.value.trim();

    if (!raw) {
      throw new Error(`Enter ${config.label.toLowerCase()}.`);
    }

    if (config.type === "number") {
      const value = Number(raw);

      if (!Number.isFinite(value)) {
        throw new Error(`Enter a valid number for ${config.label}.`);
      }

      if (config.min !== undefined && value < config.min) {
        throw new Error(`${config.label} must be at least ${config.min}.`);
      }

      if (config.max !== undefined && value > config.max) {
        throw new Error(`${config.label} cannot exceed ${config.max}.`);
      }

      if (config.step === "1" && !Number.isInteger(value)) {
        throw new Error(`${config.label} must be a whole number.`);
      }

      values[config.name] = value;
    } else {
      values[config.name] = raw;
    }
  }

  return values;
}

function parseDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    !Number.isFinite(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error("Enter a valid date.");
  }

  return date;
}

function minutesFromTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function calculate(type, v) {
  switch (type) {
    case "emi": {
      const months = v.years * 12;
      const monthlyRate = v.rate / 1200;

      const emi =
        monthlyRate === 0
          ? v.principal / months
          : (v.principal * monthlyRate) /
            (1 - Math.pow(1 + monthlyRate, -months));

      const total = emi * months;

      return {
        primary: money(emi),
        summary: "Estimated payment each month.",
        details: [
          ["Total repayment", money(total)],
          ["Total interest", money(total - v.principal)],
        ],
        explanation:
          "EMI = P × r ÷ [1 − (1 + r)^−n], where P is the loan, r is the monthly interest rate, and n is the number of monthly payments. A 0% loan is divided equally across the months.",
      };
    }

    case "simple-interest": {
      const interest = (v.principal * v.rate * v.years) / 100;

      return {
        primary: money(interest),
        summary: "Interest earned over the selected period.",
        details: [["Final amount", money(v.principal + interest)]],
        explanation:
          "Simple interest = starting amount × annual rate × years ÷ 100.",
      };
    }

    case "compound-interest": {
      const total =
        v.principal *
        Math.pow(1 + v.rate / 1200, v.years * 12);

      return {
        primary: money(total),
        summary: "Estimated value with monthly compounding.",
        details: [["Interest earned", money(total - v.principal)]],
        explanation:
          "Final amount = starting amount × (1 + annual rate ÷ 1200)^(12 × years). This assumes a constant rate and monthly compounding.",
      };
    }

    case "savings": {
      const remaining = Math.max(0, v.goal - v.current);

      return {
        primary: money(remaining / v.months),
        summary:
          remaining === 0
            ? "You have already reached your goal."
            : "Amount to put aside each month.",
        details: [["Amount still needed", money(remaining)]],
        explanation:
          "Monthly savings = max(0, goal − amount already saved) ÷ months. This estimate does not include investment returns.",
      };
    }

    case "discount": {
      const saving = (v.price * v.rate) / 100;

      return {
        primary: money(v.price - saving),
        summary: "Price after applying the discount.",
        details: [["You save", money(saving)]],
        explanation:
          "Discount amount = original price × discount rate ÷ 100. Subtract that amount from the original price.",
      };
    }

    case "gst": {
      const tax = (v.price * v.rate) / 100;

      return {
        primary: money(v.price + tax),
        summary: "Total after adding GST.",
        details: [["GST amount", money(tax)]],
        explanation:
          "GST amount = price before GST × GST rate ÷ 100. Add GST to the original price.",
      };
    }

    case "tip": {
      const tip = (v.bill * v.rate) / 100;
      const total = v.bill + tip;

      return {
        primary: money(total / v.people),
        summary: `Equal share for ${v.people} ${
          v.people === 1 ? "person" : "people"
        }.`,
        details: [
          ["Tip amount", money(tip)],
          ["Total bill", money(total)],
        ],
        explanation:
          "Add the tip to the bill, then divide the total equally by the number of people.",
      };
    }

    case "age": {
      const birth = parseDate(v.birth);
      const on = parseDate(v.on);

      if (birth > on) {
        throw new Error(
          "Date of birth cannot be after the selected date."
        );
      }

      let years = on.getUTCFullYear() - birth.getUTCFullYear();
      const birthdayPassed =
        on.getUTCMonth() > birth.getUTCMonth() ||
        (on.getUTCMonth() === birth.getUTCMonth() &&
          on.getUTCDate() >= birth.getUTCDate());

      if (!birthdayPassed) years--;

      const days = Math.round((on - birth) / 86400000);

      return {
        primary: `${years} ${years === 1 ? "year" : "years"}`,
        summary: "Age in completed years on the selected date.",
        details: [["Days lived", number(days)]],
        explanation:
          "Subtract the birth year from the selected year, then subtract one if the birthday has not occurred yet that year.",
      };
    }

    case "date-difference": {
      const start = parseDate(v.start);
      const end = parseDate(v.end);
      const days = Math.round(
        Math.abs(end - start) / 86400000
      );

      return {
        primary: `${number(days)} ${days === 1 ? "day" : "days"}`,
        summary: "Elapsed calendar days between the dates.",
        details: [["Weeks", number(days / 7)]],
        explanation:
          "Subtract the dates and divide the difference in milliseconds by the length of a day. The start day is not counted.",
      };
    }

    case "time-duration": {
      const start = minutesFromTime(v.start);
      const end = minutesFromTime(v.end);
      const elapsed = (end - start + 1440) % 1440;
      const hours = Math.floor(elapsed / 60);
      const minutes = elapsed % 60;

      return {
        primary: `${hours} h ${minutes} min`,
        summary:
          end < start
            ? "The end time is treated as the next day."
            : "Elapsed time on the same day.",
        details: [["Total minutes", number(elapsed)]],
        explanation:
          "Convert each clock time to minutes and subtract. If the end time is earlier, count forward into the next day. Equal times produce zero.",
      };
    }

    case "bmi": {
      const heightMetres = v.height / 100;
      const bmi = v.weight / (heightMetres ** 2);

      const category =
        bmi < 18.5
          ? "Underweight"
          : bmi < 25
            ? "Healthy range"
            : bmi < 30
              ? "Overweight"
              : "Obesity range";

      return {
        primary: number(bmi),
        summary: `Standard adult BMI category: ${category}.`,
        details: [["Height in metres", number(heightMetres)]],
        explanation:
          "BMI = weight in kilograms ÷ (height in metres)². BMI is a screening measure; it does not assess health by itself.",
      };
    }

    case "percentage": {
      if (v.whole === 0) {
        throw new Error("Total must not be zero.");
      }

      const result = (v.part / v.whole) * 100;

      return {
        primary: `${number(result)}%`,
        summary: `${number(v.part)} out of ${number(v.whole)}.`,
        details: [],
        explanation:
          "Percentage = value ÷ total × 100.",
      };
    }

    case "percentage-change": {
      if (v.old === 0) {
        throw new Error(
          "Original value must not be zero."
        );
      }

      const change = ((v.new - v.old) / Math.abs(v.old)) * 100;

      return {
        primary: `${change > 0 ? "+" : ""}${number(change)}%`,
        summary:
          change > 0
            ? "Increase from the original value."
            : change < 0
              ? "Decrease from the original value."
              : "No change.",
        details: [["Numerical difference", number(v.new - v.old)]],
        explanation:
          "Percentage change = (new value − original value) ÷ absolute original value × 100.",
      };
    }

    case "weight": {
      const kgToLb = v.direction === "kg-to-lb";
      const converted = kgToLb
        ? v.value * 2.2046226218
        : v.value / 2.2046226218;

      return {
        primary: `${number(converted)} ${kgToLb ? "lb" : "kg"}`,
        summary: "Converted weight.",
        details: [],
        explanation: "1 kilogram ≈ 2.20462 pounds.",
      };
    }

    case "length": {
      const mToFt = v.direction === "m-to-ft";
      const converted = mToFt
        ? v.value * 3.280839895
        : v.value / 3.280839895;

      return {
        primary: `${number(converted)} ${mToFt ? "ft" : "m"}`,
        summary: "Converted length.",
        details: [],
        explanation: "1 metre ≈ 3.28084 feet.",
      };
    }

    case "temperature": {
      const cToF = v.direction === "c-to-f";
      const converted = cToF
        ? v.value * (9 / 5) + 32
        : (v.value - 32) * (5 / 9);

      return {
        primary: `${number(converted)}°${cToF ? "F" : "C"}`,
        summary: "Converted temperature.",
        details: [],
        explanation:
          "Fahrenheit = Celsius × 9/5 + 32. Celsius = (Fahrenheit − 32) × 5/9.",
      };
    }

    case "area": {
      const sqmToSqft = v.direction === "sqm-to-sqft";
      const converted = sqmToSqft
        ? v.value * 10.763910417
        : v.value / 10.763910417;

      return {
        primary: `${number(converted)} ${
          sqmToSqft ? "sq ft" : "sq m"
        }`,
        summary: "Converted area.",
        details: [],
        explanation:
          "1 square metre ≈ 10.76391 square feet.",
      };
    }

    case "speed": {
      const kmhToMph = v.direction === "kmh-to-mph";
      const converted = kmhToMph
        ? v.value / 1.609344
        : v.value * 1.609344;

      return {
        primary: `${number(converted)} ${
          kmhToMph ? "mph" : "km/h"
        }`,
        summary: "Converted speed.",
        details: [],
        explanation: "1 mile = 1.609344 kilometres.",
      };
    }

    case "fuel-cost": {
      const litres = v.distance / v.efficiency;

      return {
        primary: money(litres * v.price),
        summary: "Estimated fuel spending for the journey.",
        details: [["Fuel needed", `${number(litres)} L`]],
        explanation:
          "Fuel needed = distance ÷ vehicle efficiency. Fuel cost = fuel needed × price per litre.",
      };
    }

    case "buy-vs-rent": {
      const buying =
        v.purchase + v.ownMonthly * v.months - v.resale;
      const renting = v.rentMonthly * v.months;
      const difference = Math.abs(buying - renting);

      const winner =
        buying === renting
          ? "Same estimated cost"
          : buying < renting
            ? "Buying costs less"
            : "Renting costs less";

      return {
        primary: winner,
        summary:
          buying === renting
            ? `Both cost ${money(buying)} over ${
                v.months
              } months.`
            : `Estimated difference: ${money(
                difference
              )} over ${v.months} months.`,
        details: [
          ["Cost of buying", money(buying)],
          ["Cost of renting", money(renting)],
        ],
        explanation:
          "Buying = purchase price + monthly ownership costs × months − expected resale value. Renting = monthly rent × months. The resale estimate is applied at the end of the selected period.",
      };
    }

    default:
      throw new Error("Select a valid calculator.");
  }
}

function displayResult(result) {
  resultPrimary.textContent = result.primary;
  resultSummary.textContent = result.summary;
  explanationElement.textContent = result.explanation;

  resultDetails.replaceChildren();

  for (const [label, value] of result.details) {
    addDetail(label, value);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const calculator = calculators[typeSelect.value];
    const values = readValues(calculator);
    const result = calculate(typeSelect.value, values);

    // Reject inputs that produce an unbounded calculation.
    if (
      result.primary.includes("Infinity") ||
      result.primary.includes("NaN")
    ) {
      throw new Error(
        "These values are too large to calculate. Try smaller numbers."
      );
    }

    errorElement.hidden = true;
    errorElement.textContent = "";
    displayResult(result);
  } catch (error) {
    showError(error.message);
  }
});

typeSelect.addEventListener("change", loadCalculator);

document.getElementById("reset-button").addEventListener("click", () => {
  loadCalculator();
});

loadCalculator();