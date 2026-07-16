"use strict";

/* ============ Header, burger, reveal, stats, slider ============ */
(function () {
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("header--scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("nav--open");
    burger.classList.toggle("burger--open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest(".nav__link")) {
      nav.classList.remove("nav--open");
      burger.classList.remove("burger--open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  // Reveal on scroll
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal--visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 60}ms`;
    io.observe(el);
  });

  // Animated counters
  const counters = document.querySelectorAll("[data-count]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      cio.unobserve(entry.target);
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || "";
      if (reduceMotion) {
        el.textContent = target.toLocaleString("ru-RU") + suffix;
        return;
      }
      const dur = 1400;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString("ru-RU") + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  counters.forEach((el) => cio.observe(el));

  // Reviews slider
  const track = document.getElementById("reviewsTrack");
  const slides = track.children.length;
  const dotsWrap = document.getElementById("reviewDots");
  let current = 0;
  let timer = null;

  for (let i = 0; i < slides; i++) {
    const dot = document.createElement("button");
    dot.className = "reviews__dot" + (i === 0 ? " reviews__dot--active" : "");
    dot.setAttribute("aria-label", `Отзыв ${i + 1}`);
    dot.addEventListener("click", () => goTo(i, true));
    dotsWrap.appendChild(dot);
  }
  const dots = dotsWrap.children;

  function goTo(i, manual) {
    current = (i + slides) % slides;
    track.style.transform = `translateX(-${current * 100}%)`;
    for (let d = 0; d < dots.length; d++) {
      dots[d].classList.toggle("reviews__dot--active", d === current);
    }
    if (manual) restartAuto();
  }
  function restartAuto() {
    if (reduceMotion) return;
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1, false), 6000);
  }
  document.getElementById("reviewPrev").addEventListener("click", () => goTo(current - 1, true));
  document.getElementById("reviewNext").addEventListener("click", () => goTo(current + 1, true));
  restartAuto();
})();

/* ============ Quiz configurator ============ */
(function () {
  const PRICES = {
    facade: { plastic: 55000, mdf: 75000, veneer: 95000, solid: 125000 },
    layoutFactor: { straight: 1, corner: 1.25, u: 1.5, island: 1.7 },
    countertopPerM: { ldsp: 4500, acrylic: 15000, quartz: 26000, wood: 12000 },
  };

  const icons = {
    straight: '<svg width="40" height="28" viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="10" width="36" height="8" rx="1.5"/></svg>',
    corner: '<svg width="40" height="28" viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 3.5h8v21H2zM10 17.5h28v7H10z"/></svg>',
    u: '<svg width="40" height="28" viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 3.5h8v21H2zM30 3.5h8v21h-8zM10 17.5h20v7H10z"/></svg>',
    island: '<svg width="40" height="28" viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="3.5" width="36" height="7" rx="1.5"/><rect x="11" y="17.5" width="18" height="7" rx="1.5"/></svg>',
    style: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h20M12 2v20"/><rect x="2" y="2" width="20" height="20" rx="2.5"/></svg>',
  };

  const steps = [
    {
      key: "layout",
      question: "Выберите планировку кухни",
      options: [
        { value: "straight", name: "Прямая", hint: "Вдоль одной стены", icon: icons.straight },
        { value: "corner", name: "Угловая", hint: "Г-образная, самая популярная", icon: icons.corner },
        { value: "u", name: "П-образная", hint: "Максимум мест хранения", icon: icons.u },
        { value: "island", name: "Островная", hint: "С отдельным островом", icon: icons.island },
      ],
    },
    {
      key: "style",
      question: "Какой стиль вам ближе?",
      options: [
        { value: "Минимализм", name: "Минимализм", hint: "Гладкие фасады, скрытые ручки" },
        { value: "Современная классика", name: "Современная классика", hint: "Фрезеровка, спокойные тона" },
        { value: "Лофт", name: "Лофт", hint: "Тёмные тона, металл, дерево" },
        { value: "Скандинавский", name: "Скандинавский", hint: "Светлый, уютный, натуральный" },
      ],
    },
    {
      key: "facade",
      question: "Материал фасадов",
      options: [
        { value: "plastic", name: "Пластик", hint: "Практично и доступно" },
        { value: "mdf", name: "МДФ эмаль", hint: "Любой цвет, матовый или глянец" },
        { value: "veneer", name: "Шпон дерева", hint: "Натуральная текстура" },
        { value: "solid", name: "Массив дерева", hint: "Премиум, максимум фактуры" },
      ],
    },
    {
      key: "countertop",
      question: "Столешница",
      options: [
        { value: "ldsp", name: "ЛДСП / HPL", hint: "Стандарт, богатый выбор декоров" },
        { value: "wood", name: "Массив дерева", hint: "Тепло натурального дерева" },
        { value: "acrylic", name: "Акриловый камень", hint: "Бесшовная, ремонтопригодная" },
        { value: "quartz", name: "Кварцевый агломерат", hint: "Максимальная прочность" },
      ],
    },
    { key: "length", question: "Примерная длина кухни", type: "slider", min: 2, max: 7, step: 0.5, default: 3.5 },
    { key: "contact", question: "Куда отправить точный расчёт?", type: "form" },
  ];

  const labels = {
    layout: { straight: "Прямая", corner: "Угловая", u: "П-образная", island: "Островная" },
    facade: { plastic: "Пластик", mdf: "МДФ эмаль", veneer: "Шпон", solid: "Массив" },
    countertop: { ldsp: "ЛДСП", wood: "Массив", acrylic: "Акрил", quartz: "Кварц" },
  };

  const answers = {};
  let stepIndex = 0;

  const intro = document.getElementById("quizIntro");
  const card = document.getElementById("quizCard");
  const body = document.getElementById("quizBody");
  const bar = document.getElementById("quizProgressBar");
  const stepLabel = document.getElementById("quizStepLabel");
  const backBtn = document.getElementById("quizBack");

  document.getElementById("quizStart").addEventListener("click", () => {
    intro.hidden = true;
    card.hidden = false;
    renderStep();
    card.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  backBtn.addEventListener("click", () => {
    if (stepIndex > 0) {
      stepIndex--;
      renderStep();
    }
  });

  function calcPrice() {
    const base = PRICES.facade[answers.facade] || 75000;
    const factor = PRICES.layoutFactor[answers.layout] || 1;
    const top = PRICES.countertopPerM[answers.countertop] || 0;
    const len = answers.length || 3.5;
    const total = (base + top) * len * factor;
    return { low: Math.round(total * 0.88 / 1000) * 1000, high: Math.round(total * 1.12 / 1000) * 1000 };
  }

  const fmt = (n) => n.toLocaleString("ru-RU");

  function renderStep() {
    const step = steps[stepIndex];
    bar.style.width = `${((stepIndex + 1) / steps.length) * 100}%`;
    stepLabel.textContent = `Шаг ${stepIndex + 1} из ${steps.length}`;
    backBtn.hidden = stepIndex === 0;

    if (step.type === "slider") return renderSlider(step);
    if (step.type === "form") return renderForm(step);

    body.innerHTML = `
      <h3 class="quiz__question">${step.question}</h3>
      <div class="quiz__options">
        ${step.options.map((o) => `
          <button class="quiz__option" data-value="${o.value}">
            ${o.icon || ""}
            <span class="quiz__option-name">${o.name}</span>
            <span class="quiz__option-hint">${o.hint}</span>
          </button>`).join("")}
      </div>`;

    body.querySelectorAll(".quiz__option").forEach((btn) => {
      btn.addEventListener("click", () => {
        answers[step.key] = btn.dataset.value;
        stepIndex++;
        renderStep();
      });
    });
  }

  function renderSlider(step) {
    const val = answers[step.key] || step.default;
    body.innerHTML = `
      <h3 class="quiz__question">${step.question}</h3>
      <div class="quiz__slider-wrap">
        <div class="quiz__slider-value"><span id="lenValue">${String(val).replace(".", ",")}</span> <small>метра</small></div>
        <input type="range" class="quiz__range" id="lenRange" min="${step.min}" max="${step.max}" step="${step.step}" value="${val}" aria-label="Длина кухни в метрах">
        <div class="quiz__slider-marks"><span>${step.min} м</span><span>${step.max} м</span></div>
      </div>
      <button class="btn btn--gold quiz__next" id="lenNext">Продолжить</button>`;

    const range = document.getElementById("lenRange");
    const out = document.getElementById("lenValue");
    const paint = () => {
      const p = ((range.value - step.min) / (step.max - step.min)) * 100;
      range.style.setProperty("--fill", `${p}%`);
      out.textContent = String(range.value).replace(".", ",");
    };
    paint();
    range.addEventListener("input", paint);
    document.getElementById("lenNext").addEventListener("click", () => {
      answers[step.key] = parseFloat(range.value);
      stepIndex++;
      renderStep();
    });
  }

  function renderForm(step) {
    const { low, high } = calcPrice();
    body.innerHTML = `
      <div class="quiz__result">
        <p class="quiz__result-label">Предварительный расчёт</p>
        <p class="quiz__result-price">${fmt(low)} – ${fmt(high)} ₽</p>
        <p class="quiz__result-note">Точная стоимость зависит от наполнения и фурнитуры — дизайнер уточнит её после бесплатного замера</p>
        <div class="quiz__result-config">
          <span class="quiz__chip">${labels.layout[answers.layout] || ""}</span>
          <span class="quiz__chip">${answers.style || ""}</span>
          <span class="quiz__chip">Фасад: ${labels.facade[answers.facade] || ""}</span>
          <span class="quiz__chip">Столешница: ${labels.countertop[answers.countertop] || ""}</span>
          <span class="quiz__chip">${String(answers.length).replace(".", ",")} м</span>
        </div>
      </div>
      <form class="quiz__form" id="quizForm" novalidate>
        <div class="quiz__field">
          <label class="quiz__label" for="qName">Ваше имя</label>
          <input class="quiz__input" id="qName" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться">
        </div>
        <div class="quiz__field">
          <label class="quiz__label" for="qPhone">Телефон <em>*</em></label>
          <input class="quiz__input" id="qPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__" required>
          <span class="quiz__error" id="qPhoneError">Введите телефон в формате +7 (900) 000-00-00</span>
        </div>
        <button type="submit" class="btn btn--gold quiz__next">Получить точный расчёт</button>
        <p class="quiz__hint">Нажимая кнопку, вы соглашаетесь с обработкой персональных данных. Это демо — заявка никуда не отправляется.</p>
      </form>`;

    const form = document.getElementById("quizForm");
    const phone = document.getElementById("qPhone");
    const phoneError = document.getElementById("qPhoneError");

    phone.addEventListener("input", () => {
      let d = phone.value.replace(/\D/g, "");
      if (d.startsWith("8")) d = "7" + d.slice(1);
      if (d && !d.startsWith("7")) d = "7" + d;
      d = d.slice(0, 11);
      let out = "";
      if (d.length > 0) out = "+7";
      if (d.length > 1) out += " (" + d.slice(1, 4);
      if (d.length >= 4) out += ") " + d.slice(4, 7);
      if (d.length >= 7) out += "-" + d.slice(7, 9);
      if (d.length >= 9) out += "-" + d.slice(9, 11);
      phone.value = out;
      phone.classList.remove("quiz__input--error");
      phoneError.classList.remove("quiz__error--show");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const digits = phone.value.replace(/\D/g, "");
      if (digits.length !== 11) {
        phone.classList.add("quiz__input--error");
        phoneError.classList.add("quiz__error--show");
        phone.focus();
        return;
      }
      renderSuccess();
    });
  }

  function renderSuccess() {
    bar.style.width = "100%";
    stepLabel.textContent = "Готово";
    backBtn.hidden = true;
    body.innerHTML = `
      <div class="quiz__success">
        <div class="quiz__success-icon">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
        </div>
        <h3 class="quiz__success-title">Заявка принята!</h3>
        <p class="quiz__success-text">Дизайнер свяжется с вами в течение 15 минут в рабочее время, уточнит детали и назначит бесплатный замер.</p>
      </div>`;
  }
})();
