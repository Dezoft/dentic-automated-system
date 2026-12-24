(() => {
  const DEFAULT_DOCTOR_IMG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
        <rect width="600" height="600" fill="#ddf1ee"/>
        <circle cx="300" cy="225" r="85" fill="#7fb5b0"/>
        <path d="M140 520c0-92 72-155 160-155s160 63 160 155" fill="#7fb5b0"/>
      </svg>`
    );

  function makeServiceFallback(label, accent = "#0b5453", bg = "#ddf1ee") {
    return (
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="360" viewBox="0 0 900 360">
          <rect width="900" height="360" fill="${bg}"/>
          <rect x="36" y="36" width="828" height="288" rx="20" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="10 10"/>
          <text x="50%" y="47%" dominant-baseline="middle" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="28" font-weight="700">${label}</text>
          <text x="50%" y="59%" dominant-baseline="middle" text-anchor="middle" fill="${accent}" fill-opacity="0.75" font-family="sans-serif" font-size="16">Клиника Shpazt · Чита</text>
        </svg>`
      )
    );
  }

  const SERVICES = {
    caries: {
      slug: "caries",
      title: "Лечение кариеса",
      shortDesc: "Диагностика, лечение и восстановление зуба.",
      priceFrom: "3 500 ₽",
      lead: "Удаляем поражённые ткани под контролем оптики и восстанавливаем анатомию зуба композитом с точным подбором оттенка эмали.",
      tags: ["1 визит", "Композит премиум", "Гарантия 2 года"],
      image: "assets/services/caries.jpg",
      imageAlt: "Терапевтическое лечение кариеса",
      fallbackBg: "#e3f3f0",
      steps: [
        { title: "Фотопротокол и осмотр", text: "Оцениваем глубину очага и состояние соседних зубов." },
        { title: "Анестезия и изоляция", text: "Ставим коффердам и обезболиваем область работы." },
        { title: "Реставрация", text: "Восстанавливаем бугры и фиссуры по прикусу." },
        { title: "Полировка", text: "Доводим поверхность до блеска, чтобы меньше копился налёт." },
      ],
      prices: [
        { name: "Лечение поверхностного кариеса", term: "45 мин", price: "от 3 500 ₽" },
        { name: "Лечение среднего кариеса", term: "60 мин", price: "от 4 800 ₽" },
        { name: "Лечение глубокого кариеса с прокладкой", term: "75 мин", price: "от 6 200 ₽" },
        { name: "Художественная реставрация скола", term: "60 мин", price: "от 5 400 ₽" },
      ],
      doctor: {
        name: "Соколова Анна",
        role: "Терапевт · стаж 9 лет",
        photo: "assets/doctors/sokolova.jpg",
        bio: "Специализируется на лечении кариеса, пульпита и восстановлении контактных пунктов без завышения прикуса.",
      },
      faq: [
        { q: "Можно ли вылечить кариес без укола?", p: "При поверхностном поражении эмали — да. При среднем и глубоком используем местную анестезию." },
        { q: "Сколько зубов лечат за один приём?", p: "Обычно 1–2 зуба в одном квадранте, чтобы не утомлять пациента." },
        { q: "Отличается ли пломба от родного зуба?", p: "Оттенок и прозрачность подбираем индивидуально под эмаль." },
        { q: "Что делать, если зуб реагирует на холодное после приёма?", p: "Небольшая чувствительность в первые дни допустима; если не проходит — запишитесь на коррекцию." },
      ],
    },
    hygiene: {
      slug: "hygiene",
      title: "Профессиональная гигиена",
      shortDesc: "Удаление налёта и камня, полировка, рекомендации по уходу.",
      priceFrom: "4 200 ₽",
      lead: "Снимаем минерализованные отложения ультразвуком, удаляем пигментный налёт Air Flow и защищаем эмаль реминерализующим составом.",
      tags: ["1 визит", "Ультразвук + Air Flow", "Подбор ухода"],
      image: "assets/services/hygiene.jpg",
      imageAlt: "Профессиональная гигиена полости рта",
      fallbackBg: "#dff2ef",
      steps: [
        { title: "Индикация налёта", text: "Показываем зоны, где щётке не хватает эффективности." },
        { title: "Ультразвуковой скейлинг", text: "Аккуратно убираем над- и поддесневой камень." },
        { title: "Air Flow", text: "Счищаем налёт от кофе, чая и табака." },
        { title: "Фторирование и план", text: "Наносим защитный лак и подбираем домашнюю линейку." },
      ],
      prices: [
        { name: "Комплексная гигиена (2 челюсти)", term: "60 мин", price: "от 4 200 ₽" },
        { name: "Гигиена при брекет-системе", term: "75 мин", price: "от 5 500 ₽" },
        { name: "Глубокое фторирование эмали", term: "25 мин", price: "от 2 100 ₽" },
        { name: "Снятие налёта Air Flow (1 челюсть)", term: "30 мин", price: "от 2 400 ₽" },
      ],
      doctor: {
        name: "Соколова Анна",
        role: "Терапевт · стаж 9 лет",
        photo: "assets/doctors/sokolova.jpg",
        bio: "Ведёт профилактические приёмы, помогает остановить кровоточивость дёсен и подобрать ирригатор и пасту.",
      },
      faq: [
        { q: "Как часто повторять гигиену?", p: "В стандартном случае раз в 6 месяцев, при курении или брекетах — раз в 3–4 месяца." },
        { q: "Повреждает ли Air Flow эмаль?", p: "Нет, мелкодисперсный порошок работает только по налёту и биоплёнке." },
        { q: "Можно ли делать чистку при кровоточивости дёсен?", p: "Да, именно снятие камня и налёта чаще всего убирает воспаление." },
        { q: "Когда можно есть после процедуры?", p: "Через 1–2 часа; красящие напитки лучше отложить на сутки." },
      ],
    },
    implantation: {
      slug: "implantation",
      title: "Имплантация",
      shortDesc: "Восстановление утраченных зубов с индивидуальным планом.",
      priceFrom: "28 000 ₽",
      lead: "Восстанавливаем утраченные зубы с сохранением соседних. До операции согласуем хирургический и ортопедический этапы и фиксируем стоимость.",
      tags: ["2–3 этапа", "Без обточки соседних", "Гарантия 2 года"],
      image: "assets/services/implantation.jpg",
      imageAlt: "Имплантация зубов",
      fallbackBg: "#e6f0ef",
      steps: [
        { title: "Диагностика и 3D-план", text: "Оцениваем объём кости и выбираем размер импланта." },
        { title: "Установка импланта", text: "Малотравматичная операция под анестезией." },
        { title: "Формирователь десны", text: "Формируем ровный контур мягких тканей." },
        { title: "Коронка на имплант", text: "Фиксируем постоянную конструкцию после остеоинтеграции." },
      ],
      prices: [
        { name: "Консультация хирурга-имплантолога", term: "40 мин", price: "от 1 000 ₽" },
        { name: "Установка дентального импланта", term: "60 мин", price: "от 28 000 ₽" },
        { name: "Формирователь десны", term: "30 мин", price: "от 4 500 ₽" },
        { name: "Циркониевая коронка на имплант", term: "10 дней", price: "от 19 500 ₽" },
      ],
      doctor: {
        name: "Громов Сергей",
        role: "Хирург-имплантолог · стаж 12 лет",
        photo: "assets/doctors/gromov.jpg",
        bio: "Проводит классическую и одномоментную имплантацию, направленную костную регенерацию и атравматичное удаление.",
      },
      faq: [
        { q: "Насколько болезненна установка импланта?", p: "Сама операция проходит под местной анестезией; отёк и тянущие ощущения обычно держатся 2–3 дня." },
        { q: "Сколько длится приживление?", p: "На нижней челюсти обычно 2–3 месяца, на верхней — до 4 месяцев." },
        { q: "Можно ли поставить имплант сразу после удаления?", p: "В ряде случаев да, если позволяют условия костной ткани и нет острого гнойного процесса." },
        { q: "Оплата вносится сразу за весь курс?", p: "Нет, оплата разбивается по этапам лечения." },
      ],
    },
    prosthetics: {
      slug: "prosthetics",
      title: "Протезирование",
      shortDesc: "Коронки, виниры и съёмные конструкции.",
      priceFrom: "14 000 ₽",
      lead: "Возвращаем прочность жевания и эстетику улыбки с помощью коронок из диоксида циркония, керамических виниров и современных съёмных протезов.",
      tags: ["Цифровое моделирование", "Естественный оттенок", "Гарантия 2 года"],
      image: "assets/services/prosthetics.jpg",
      imageAlt: "Протезирование зубов",
      fallbackBg: "#e1f2f1",
      steps: [
        { title: "Планирование улыбки", text: "Подбираем форму, высоту прикуса и оттенок." },
        { title: "Подготовка и оттиски", text: "Бережно препарируем зуб и передаём данные в лабораторию." },
        { title: "Временная защита", text: "Ставим временную коронку на период изготовления." },
        { title: "Примерка и фиксация", text: "Проверяем контакты и цементируем постоянную работу." },
      ],
      prices: [
        { name: "Коронка металлокерамическая", term: "7–10 дней", price: "от 14 000 ₽" },
        { name: "Коронка из диоксида циркония", term: "10 дней", price: "от 19 500 ₽" },
        { name: "Керамический винир E-max", term: "10–14 дней", price: "от 24 000 ₽" },
        { name: "Частичный съёмный протез", term: "14 дней", price: "от 22 000 ₽" },
      ],
      doctor: {
        name: "Громов Сергей",
        role: "Хирург-имплантолог · стаж 12 лет",
        photo: "assets/doctors/gromov.jpg",
        bio: "Совмещает хирургическую подготовку и ортопедическое восстановление для точного баланса прикуса.",
      },
      faq: [
        { q: "Чем циркониевая коронка отличается от металлокерамики?", p: "В ней нет металлического каркаса, поэтому край не темнеет у десны и лучше пропускает свет." },
        { q: "Нужно ли депульпировать зуб под коронку?", p: "Не всегда — живые зубы сохраняем, если позволяет толщина тканей." },
        { q: "Как ухаживать за винирами и коронками?", p: "Обычная чистка дважды в день, ирригатор и профгигиена раз в полгода." },
        { q: "Сколько времени занимает примерка?", p: "Обычно 20–30 минут." },
      ],
    },
    orthodontics: {
      slug: "orthodontics",
      title: "Брекеты и элайнеры",
      shortDesc: "Исправление прикуса и выравнивание зубов.",
      priceFrom: "45 000 ₽",
      lead: "Корректируем положение зубов и прикус у подростков и взрослых с помощью металлических, керамических систем и прозрачных элайнеров.",
      tags: ["Индивидуальный план", "Контроль 1 раз в 4–8 нед.", "Ретенция в конце"],
      image: "assets/services/orthodontics.jpg",
      imageAlt: "Брекеты и элайнеры",
      fallbackBg: "#e4f1ef",
      steps: [
        { title: "Диагностика прикуса", text: "Анализируем смыкание, снимки и рассчитываем сроки." },
        { title: "Санация и гигиена", text: "Перед фиксацией устраняем кариес и налёт." },
        { title: "Установка и активация", text: "Фиксируем систему или выдаём серию кап с контролем." },
        { title: "Закрепление результата", text: "Устанавливаем ретейнер и ночную капу." },
      ],
      prices: [
        { name: "Металлическая брекет-система (1 челюсть)", term: "от 12 мес.", price: "от 45 000 ₽" },
        { name: "Керамическая брекет-система (1 челюсть)", term: "от 14 мес.", price: "от 62 000 ₽" },
        { name: "Элайнеры (базовый курс)", term: "от 6 мес.", price: "от 95 000 ₽" },
        { name: "Плановый осмотр и активация", term: "30 мин", price: "от 2 500 ₽" },
      ],
      doctor: {
        name: "Белова Мария",
        role: "Ортодонт · стаж 7 лет",
        photo: "assets/doctors/belova.jpg",
        bio: "Подбирает ортодонтические аппараты под образ жизни пациента и контролирует здоровье ВНЧС на протяжении курса.",
      },
      faq: [
        { q: "Не поздно ли выравнивать зубы после 25–30 лет?", p: "Нет, ортодонтическое лечение успешно проходит и во взрослом возрасте." },
        { q: "Что незаметнее: керамика или элайнеры?", p: "Элайнеры почти не видны при разговоре и снимаются на время еды." },
        { q: "Больно ли после замены дуги или капы?", p: "Давление ощущается 2–3 дня после активации — это нормальная реакция связочного аппарата." },
        { q: "Что входит в стоимость курса?", p: "На консультации врач раздельно озвучивает аппаратуру, фиксацию, активации и ретенцию." },
      ],
    },
    pediatric: {
      slug: "pediatric",
      title: "Детская стоматология",
      shortDesc: "Бережный приём и лечение для детей.",
      priceFrom: "2 800 ₽",
      lead: "Знакомим ребёнка со стоматологией без страха: проводим адаптационные осмотры, лечим молочные зубы и защищаем фиссуры.",
      tags: ["Адаптация", "Щадящие методики", "Для детей"],
      image: "assets/services/pediatric.jpg",
      imageAlt: "Детская стоматология",
      fallbackBg: "#e7f4f1",
      steps: [
        { title: "Знакомство в игровой форме", text: "Показываем инструменты и даём привыкнуть к креслу." },
        { title: "Осмотр без боли", text: "Проверяем эмаль, уздечки и формирование прикуса." },
        { title: "Лечение или герметизация", text: "Пломбируем кариес или запечатываем фиссуры." },
        { title: "Памятка родителям", text: "Даём понятный план контроля смены зубов." },
      ],
      prices: [
        { name: "Адаптационный осмотр ребёнка", term: "30 мин", price: "от 1 200 ₽" },
        { name: "Лечение кариеса молочного зуба", term: "40 мин", price: "от 2 800 ₽" },
        { name: "Герметизация фиссур (1 зуб)", term: "25 мин", price: "от 2 100 ₽" },
        { name: "Детская гигиена и фторирование", term: "40 мин", price: "от 3 100 ₽" },
      ],
      doctor: {
        name: "Белова Мария",
        role: "Детский стоматолог-ортодонт · стаж 7 лет",
        photo: "assets/doctors/belova.jpg",
        bio: "Помогает детям спокойно переносить осмотры и вовремя отслеживает места для постоянных зубов.",
      },
      faq: [
        { q: "Зачем лечить молочные зубы, если они выпадут?", p: "Кариес вызывает боль и воспаление, а ранняя потеря зуба ведёт к смещению прикуса." },
        { q: "Сколько длится первый визит?", p: "Обычно 20–30 минут, чтобы ребёнок не устал." },
        { q: "Можно ли зайти в кабинет вместе с ребёнком?", p: "Да, родители всегда могут находиться рядом." },
        { q: "Что такое герметизация фиссур?", p: "Заполнение глубоких бороздок жевательного зуба защитным материалом от налёта." },
      ],
    },
  };

  const ORDER = ["caries", "hygiene", "implantation", "prosthetics", "orthodontics", "pediatric"];

  const ALIASES = {
    caries: "caries",
    "лечение-кариеса": "caries",
    "лечение кариеса": "caries",
    hygiene: "hygiene",
    "профессиональная-гигиена": "hygiene",
    "профессиональная гигиена": "hygiene",
    implantation: "implantation",
    implant: "implantation",
    имплантация: "implantation",
    "имплантация зубов": "implantation",
    prosthetics: "prosthetics",
    протезирование: "prosthetics",
    orthodontics: "orthodontics",
    "брекеты-и-элайнеры": "orthodontics",
    "брекеты и элайнеры": "orthodontics",
    pediatric: "pediatric",
    "детская-стоматология": "pediatric",
    "детская стоматология": "pediatric",
  };

  function resolveSlug(raw) {
    if (!raw) return null;
    const key = decodeURIComponent(String(raw)).trim().toLowerCase();
    return ALIASES[key] || (SERVICES[key] ? key : null);
  }

  function bindImageFallback(img, fallbackSrc) {
    img.addEventListener(
      "error",
      () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = "1";
        img.src = fallbackSrc;
      },
      { once: true }
    );
  }

  function renderHomeServices() {
    const grid = document.getElementById("services-grid");
    if (!grid) return;

    grid.innerHTML = ORDER.map((slug) => {
      const item = SERVICES[slug];
      return `
        <a class="card" href="service.html?slug=${encodeURIComponent(item.slug)}">
          <h3>${item.title}</h3>
          <p>${item.shortDesc}</p>
          <div class="card__foot"><span>от ${item.priceFrom.replace(/^от\s*/i, "")}</span><span class="card__more">Подробнее →</span></div>
        </a>
      `;
    }).join("");
  }

  function renderServicePage() {
    const titleEl = document.getElementById("service-title");
    if (!titleEl) return;

    const params = new URLSearchParams(window.location.search);
    const rawParam = params.get("slug") || params.get("service");
    const slug = resolveSlug(rawParam) || "implantation";
    const service = SERVICES[slug];

    document.title = `${service.title} — Shpazt`;

    const crumbEl = document.getElementById("service-breadcrumb");
    if (crumbEl) crumbEl.textContent = service.title;

    titleEl.textContent = service.title;

    const leadEl = document.getElementById("service-lead");
    if (leadEl) leadEl.textContent = service.lead;

    const tagsEl = document.getElementById("service-tags");
    if (tagsEl) {
      tagsEl.innerHTML = service.tags.map((t) => `<li>${t}</li>`).join("");
    }

    const mediaEl = document.getElementById("service-media");
    if (mediaEl) {
      mediaEl.innerHTML = `<img class="placeholder placeholder--wide" src="${service.image}" alt="${service.imageAlt}">`;
      const img = mediaEl.querySelector("img");
      if (img) {
        img.style.objectFit = "cover";
        img.style.width = "100%";
        bindImageFallback(img, makeServiceFallback(service.title, "#0b5453", service.fallbackBg));
      }
    }

    const priceEl = document.getElementById("service-price");
    if (priceEl) priceEl.textContent = service.priceFrom;

    const stepsEl = document.getElementById("service-steps");
    if (stepsEl) {
      stepsEl.innerHTML = service.steps
        .map(
          (s, i) => `
            <div class="step">
              <div class="step__num">${i + 1}</div>
              <h3>${s.title}</h3>
              <p>${s.text}</p>
            </div>
          `
        )
        .join("");
    }

    const pricesBody = document.getElementById("service-prices-body");
    if (pricesBody) {
      pricesBody.innerHTML = service.prices
        .map(
          (row) => `
            <tr>
              <td>${row.name}</td>
              <td class="muted">${row.term}</td>
              <td>${row.price}</td>
            </tr>
          `
        )
        .join("");
    }

    const docPhoto = document.getElementById("service-doctor-photo");
    if (docPhoto) {
      docPhoto.src = service.doctor.photo;
      docPhoto.alt = service.doctor.name;
      bindImageFallback(docPhoto, DEFAULT_DOCTOR_IMG);
    }

    const docName = document.getElementById("service-doctor-name");
    if (docName) docName.textContent = service.doctor.name;

    const docRole = document.getElementById("service-doctor-role");
    if (docRole) docRole.textContent = service.doctor.role;

    const docBio = document.getElementById("service-doctor-bio");
    if (docBio) docBio.textContent = service.doctor.bio;

    const faqEl = document.getElementById("service-faq");
    if (faqEl) {
      faqEl.innerHTML = service.faq
        .map(
          (item) => `
            <details>
              <summary>${item.q}</summary>
              <p>${item.p}</p>
            </details>
          `
        )
        .join("");
    }

    const bookingLink = document.getElementById("service-booking-link");
    if (bookingLink) {
      bookingLink.href = `patient/booking.html?service=${encodeURIComponent(service.title)}`;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("img[data-doctor-fallback]").forEach((img) => {
      bindImageFallback(img, DEFAULT_DOCTOR_IMG);
    });
    renderHomeServices();
    renderServicePage();
  });

  window.ShpaztServices = { SERVICES, ORDER, resolveSlug };
})();