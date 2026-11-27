(function (Helpers) {
  const UNKNOWN = "Не определено";

  /**
   * @typedef {Object} NamedVersion
   * @property {string} name
   * @property {string} version
   */

  /**
   * @typedef {Object} DeviceInfo
   * @property {string} device
   * @property {string} model
   */

  /**
   * @typedef {Object} UserAgentInfo
   * @property {string} device
   * @property {string} model
   * @property {string} browser
   * @property {string} os
   */

  /**
   * @typedef {Object} BrowserRule
   * @property {string} name
   * @property {RegExp} pattern
   * @property {RegExp} [when]
   */

  /** @type {Readonly<Record<string, string>>} */
  const WINDOWS_VERSIONS = Object.freeze({
    "10.0": "10/11",
    "6.3": "8.1",
    "6.2": "8",
    "6.1": "7",
    "6.0": "Vista",
    "5.2": "XP",
    "5.1": "XP",
    "5.0": "2000",
  });

  /** @type {readonly BrowserRule[]} */
  const BROWSER_RULES = Object.freeze([
    { name: "Instagram", pattern: /Instagram[ /](\d+(?:\.\d+)*)/ },
    { name: "Facebook", pattern: /FBAV\/(\d+(?:\.\d+)*)/ },
    { name: "Яндекс Браузер", pattern: /YaBrowser\/(\d+(?:\.\d+)*)/ },
    { name: "Edge", pattern: /Edg(?:e|A|iOS)?\/(\d+(?:\.\d+)*)/ },
    { name: "Opera", pattern: /(?:OPR|Opera|OPiOS)\/(\d+(?:\.\d+)*)/ },
    { name: "Samsung Internet", pattern: /SamsungBrowser\/(\d+(?:\.\d+)*)/ },
    { name: "UC Browser", pattern: /UCBrowser\/(\d+(?:\.\d+)*)/ },
    { name: "Brave", pattern: /Brave\/(\d+(?:\.\d+)*)/ },
    { name: "Vivaldi", pattern: /Vivaldi\/(\d+(?:\.\d+)*)/ },
    { name: "Firefox", pattern: /(?:Firefox|FxiOS)\/(\d+(?:\.\d+)*)/ },
    { name: "Chrome", pattern: /(?:Chrome|CriOS)\/(\d+(?:\.\d+)*)/ },
    { name: "Internet Explorer", pattern: /(?:MSIE |rv:)(\d+(?:\.\d+)*)/, when: /MSIE |Trident\// },
    { name: "Safari", pattern: /Version\/(\d+(?:\.\d+)*)/, when: /Safari\// },
  ]);

  const BOT_PATTERN =
    /(?:googlebot|bingbot|yandexbot|duckduckbot|baiduspider|applebot|slurp|facebot|facebookexternalhit|twitterbot|linkedinbot|embedly|pinterestbot|redditbot|slackbot|telegrambot|ahrefsbot|semrushbot|dotbot|petalbot|crawler|spider)/i;

  /**
   * Соединяет название и версию в одну строку для результата.
   * @param {string} name
   * @param {string} version
   * @returns {string}
   */
  function joinNameVersion(name, version) {
    if (!name) {
      return "";
    }

    if (!version) {
      return name;
    }

    return `${name} ${version}`;
  }

  /**
   * Возвращает браузер и версию из строки User-Agent.
   * @param {string} userAgent
   * @returns {NamedVersion}
   */
  function readBrowser(userAgent) {
    for (const rule of BROWSER_RULES) {
      if (rule.when && !rule.when.test(userAgent)) {
        continue;
      }

      const match = userAgent.match(rule.pattern);

      if (!match) {
        continue;
      }

      let name = rule.name;

      if (name === "Chrome" && /HeadlessChrome\//.test(userAgent)) {
        name = "Headless Chrome";
      }

      if (name === "Chrome" && /;\s*wv\)/.test(userAgent)) {
        name = "Chrome WebView";
      }

      return {
        name,
        version: match[1] ?? "",
      };
    }

    if (/Safari\//.test(userAgent) && !/Chrome|Chromium|CriOS|Edg\//.test(userAgent)) {
      return { name: "Safari", version: "" };
    }

    return { name: "", version: "" };
  }

  /**
   * Возвращает операционную систему и версию из строки User-Agent.
   * @param {string} userAgent
   * @returns {NamedVersion}
   */
  function readOs(userAgent) {
    const windowsPhone = userAgent.match(/Windows Phone(?: OS)? (\d+(?:\.\d+)*)/);

    if (windowsPhone) {
      return { name: "Windows Phone", version: windowsPhone[1] ?? "" };
    }

    const android = userAgent.match(/Android (\d+(?:\.\d+)*)/);

    if (android) {
      return { name: "Android", version: android[1] ?? "" };
    }

    if (/iPhone|iPad|iPod/.test(userAgent)) {
      const ios = userAgent.match(/CPU (?:iPhone )?OS (\d+(?:[_.]\d+)*)/);
      const version = ios?.[1]?.replace(/_/g, ".") ?? "";

      return { name: "iOS", version };
    }

    const chromeOs = userAgent.match(/CrOS \S+ (\d+(?:\.\d+)*)/);

    if (chromeOs) {
      return { name: "ChromeOS", version: chromeOs[1] ?? "" };
    }

    const windows = userAgent.match(/Windows NT (\d+\.\d+)/);

    if (windows) {
      const ntVersion = windows[1] ?? "";

      return {
        name: "Windows",
        version: WINDOWS_VERSIONS[ntVersion] ?? ntVersion,
      };
    }

    const mac = userAgent.match(/Mac OS X (\d+(?:[_.]\d+)*)/);

    if (mac) {
      return { name: "macOS", version: mac[1]?.replace(/_/g, ".") ?? "" };
    }

    if (/Linux|X11/.test(userAgent)) {
      return { name: "Linux", version: "" };
    }

    return { name: "", version: "" };
  }

  /**
   * Достаёт модель Android-устройства из скобок User-Agent.
   * @param {string} userAgent
   * @returns {string}
   */
  function readAndroidModel(userAgent) {
    const match = userAgent.match(/Android [^;]*;\s*([^)]*)\)/);

    if (!match) {
      return "";
    }

    const raw = (match[1] ?? "").split(";")[0] ?? "";
    const model = raw.replace(/\s+Build\/.*$/, "").trim();

    if (!model || /^(?:K|U|Mobile|Linux|Android)$/i.test(model)) {
      return "";
    }

    return model;
  }

  /**
   * Возвращает тип устройства и модель из строки User-Agent.
   * @param {string} userAgent
   * @returns {DeviceInfo}
   */
  function readDevice(userAgent) {
    if (BOT_PATTERN.test(userAgent)) {
      return { device: "Бот", model: "" };
    }

    if (/iPad/.test(userAgent)) {
      return { device: "Планшет", model: "iPad" };
    }

    if (/iPhone/.test(userAgent)) {
      return { device: "Телефон", model: "iPhone" };
    }

    if (/iPod/.test(userAgent)) {
      return { device: "Телефон", model: "iPod" };
    }

    if (/Windows Phone/i.test(userAgent)) {
      const lumia = userAgent.match(/Lumia [\w.]+/);

      return { device: "Телефон", model: lumia?.[0] ?? "" };
    }

    if (/Android/.test(userAgent)) {
      const model = readAndroidModel(userAgent);
      const isPhone = /Mobile|Opera Mini|Opera Mobi/i.test(userAgent);

      return {
        device: isPhone ? "Телефон" : "Планшет",
        model,
      };
    }

    if (/Mobile|IEMobile|Opera Mini|Opera Mobi/i.test(userAgent)) {
      return { device: "Телефон", model: "" };
    }

    if (/Windows|Macintosh|CrOS|Linux|X11/.test(userAgent)) {
      return { device: "Компьютер", model: "" };
    }

    return { device: "", model: "" };
  }

  /**
   * Разбирает строку User-Agent на устройство, браузер и операционную систему.
   * Пустая строка оставляет поля пустыми.
   * @param {string} userAgent
   * @returns {UserAgentInfo}
   */
  function parseUserAgent(userAgent) {
    const source = userAgent.trim();

    if (!source) {
      return {
        device: "",
        model: "",
        browser: "",
        os: "",
      };
    }

    const deviceInfo = readDevice(source);
    const browserInfo = readBrowser(source);
    const osInfo = readOs(source);

    return {
      device: deviceInfo.device || UNKNOWN,
      model: deviceInfo.model,
      browser: joinNameVersion(browserInfo.name, browserInfo.version) || UNKNOWN,
      os: joinNameVersion(osInfo.name, osInfo.version) || UNKNOWN,
    };
  }

  /** @type {import("./types.js").HelperDefinition} */
  const userAgentHelper = {
    id: "useragent",
    title: "User-Agent",
    description:
      "Вставьте строку User-Agent из баг-репорта или подставьте текущий браузер. Справа появятся тип устройства, модель, браузер и операционная система. iPad в режиме «Запросить настольный сайт» выглядит как Mac.",
    mode: "detector",
    hideHistory: true,
    resultsTitle: "Определение",
    emptyResult: "Вставьте строку User-Agent — справа появятся устройство, браузер и ОС.",
    fields: [
      {
        name: "userAgent",
        type: "textarea",
        label: "User-Agent",
        defaultValue: "",
        rows: 6,
        wrap: "soft",
        wide: true,
        selectAllOnFocus: true,
        fillCurrentUserAgent: true,
        placeholder: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ...",
      },
    ],
    resultFields: [
      { key: "device", label: "Устройство" },
      { key: "model", label: "Модель" },
      { key: "browser", label: "Браузер" },
      { key: "os", label: "ОС" },
    ],
    generate: (values) => parseUserAgent(values.userAgent ?? ""),
  };

  Helpers.parseUserAgent = parseUserAgent;
  Helpers.userAgentHelper = userAgentHelper;
})(globalThis.Helpers = globalThis.Helpers || {});
