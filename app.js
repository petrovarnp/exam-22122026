const translations = {
  en: {
    language: "Language", currency: "Currency", start: "Campaign Start", end: "Campaign End",
    revenue: "Total Revenue", orderValue: "Avg. Order Value", prospects: "Prospects",
    leads: "Leads", customers: "Customers", leadRate: "Lead Response Rate",
    prospectRate: "Prospect Response Rate", campaignSettings: "Campaign settings",
    campaignForecast: "Campaign forecast", campaignTotals: "Campaign totals",
    responseRates: "Response rates", monthlyForecast: "Monthly campaign forecast",
    people: "people", month: "Month", prospectsTooltip: "Prospects", leadsTooltip: "Leads",
    customersTooltip: "Customers"
  },
  bg: {
    language: "Език", currency: "Валута", start: "Начало на кампанията", end: "Край на кампанията",
    revenue: "Общ оборот", orderValue: "Средна стойност на поръчка", prospects: "Контакти",
    leads: "Потенциални клиенти", customers: "Клиенти", leadRate: "Процент отговор от потенциални клиенти",
    prospectRate: "Процент отговор от контакти", campaignSettings: "Настройки на кампанията",
    campaignForecast: "Прогноза на кампанията", campaignTotals: "Обобщение на кампанията",
    responseRates: "Проценти на отговор", monthlyForecast: "Месечна прогноза на кампанията",
    people: "души", month: "Месец", prospectsTooltip: "Контакти", leadsTooltip: "Потенциални клиенти",
    customersTooltip: "Клиенти"
  }
};

const elements = {
  revenue: document.querySelector("#revenue"),
  orderValue: document.querySelector("#order-value"),
  leadRate: document.querySelector("#lead-rate"),
  prospectRate: document.querySelector("#prospect-rate"),
  currency: document.querySelector("#currency"),
  language: document.querySelector("#language"),
  chart: document.querySelector("#chart")
};

const currencySymbols = { USD: "$", EUR: "€", GBP: "£" };

function safePositiveNumber(element) {
  const value = Number(element.value);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function campaignResults() {
  const customers = safePositiveNumber(elements.revenue) / safePositiveNumber(elements.orderValue);
  const leads = customers * 100 / Number(elements.leadRate.value);
  const prospects = leads * 100 / Number(elements.prospectRate.value);
  return { customers, leads, prospects };
}

function displayNumber(value) {
  return new Intl.NumberFormat(elements.language.value === "bg" ? "bg-BG" : "en-US", {
    maximumFractionDigits: 0
  }).format(Math.ceil(value));
}

function updateRangeFill(input) {
  const percent = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100;
  input.style.setProperty("--range-fill", `${percent}%`);
}

function updateChart(results) {
  const t = translations[elements.language.value];
  const labels = Array.from({ length: 6 }, (_, index) => {
    const fraction = (index + 1) / 6;
    return {
      month: index + 1,
      prospects: results.prospects * fraction,
      leads: results.leads * fraction,
      customers: results.customers * fraction
    };
  });
  const max = Math.max(20, Math.ceil(results.prospects / 20) * 20);
  const scaleMax = Math.ceil(max / 20) * 20;

  elements.chart.innerHTML = "";
  labels.forEach((value, index) => {
    const row = document.createElement("div");
    row.className = "chart-row";
    const month = document.createElement("span");
    month.className = "chart-month";
    month.textContent = value.month;
    const bar = document.createElement("div");
    bar.className = "bar-stack";
    bar.tabIndex = 0;
    bar.style.width = `${Math.min(100, value.prospects / scaleMax * 100)}%`;
    bar.setAttribute("aria-label", `${t.month} ${value.month}: ${displayNumber(value.prospects)} ${t.prospectsTooltip}, ${displayNumber(value.leads)} ${t.leadsTooltip}, ${displayNumber(value.customers)} ${t.customersTooltip}`);
    const tooltip = document.createElement("span");
    tooltip.className = "bar-tooltip";
    tooltip.innerHTML = `${t.month} #${value.month}<br>${t.prospectsTooltip}: ${displayNumber(value.prospects)}<br>${t.leadsTooltip}: ${displayNumber(value.leads)}<br>${t.customersTooltip}: ${displayNumber(value.customers)}`;
    bar.append(tooltip);
    row.append(month, bar);
    elements.chart.append(row);
    if (index === 0) {
      const axis = document.createElement("div");
      axis.className = "axis-labels";
      for (let tick = 0; tick <= scaleMax; tick += 20) {
        const label = document.createElement("span");
        label.textContent = `${tick} ${t.people}`;
        axis.append(label);
      }
      elements.chart.append(axis);
      const caption = document.createElement("span");
      caption.className = "axis-caption";
      caption.textContent = t.people;
      elements.chart.append(caption);
    }
  });
}

function update() {
  const result = campaignResults();
  const leadPercent = Number(elements.leadRate.value);
  const prospectPercent = Number(elements.prospectRate.value);
  const money = currencySymbols[elements.currency.value];

  document.querySelector("#customers-total").textContent = displayNumber(result.customers);
  document.querySelector("#leads-total").textContent = displayNumber(result.leads);
  document.querySelector("#prospects-total").textContent = displayNumber(result.prospects);
  document.querySelector("#lead-rate-output").textContent = `${leadPercent.toFixed(2)}%`;
  document.querySelector("#prospect-rate-output").textContent = `${prospectPercent.toFixed(2)}%`;
  document.querySelectorAll(".currency-symbol").forEach((item) => { item.textContent = money; });
  document.querySelector(".currency-icon").textContent = money;
  document.querySelectorAll("[data-copy]").forEach((item) => {
    item.textContent = translations[elements.language.value][item.dataset.copy];
  });
  document.querySelector(".settings").setAttribute("aria-label", translations[elements.language.value].campaignSettings);
  document.querySelector(".main-content").setAttribute("aria-label", translations[elements.language.value].campaignForecast);
  document.querySelector(".summary-cards").setAttribute("aria-label", translations[elements.language.value].campaignTotals);
  document.querySelector(".rates").setAttribute("aria-label", translations[elements.language.value].responseRates);
  document.querySelector("#chart-title").textContent = translations[elements.language.value].monthlyForecast;
  document.documentElement.lang = elements.language.value;
  document.querySelector("#prospects-progress").style.width = "100%";
  document.querySelector("#leads-progress").style.width = `${leadPercent}%`;
  document.querySelector("#customers-progress").style.width = `${Math.min(100, leadPercent * prospectPercent / 100)}%`;
  [elements.leadRate, elements.prospectRate].forEach(updateRangeFill);
  updateChart(result);
}

Object.values(elements).forEach((element) => {
  if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement) {
    element.addEventListener("input", update);
    element.addEventListener("change", update);
  }
});

update();
