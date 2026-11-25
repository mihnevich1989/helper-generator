(function (Helpers) {
  const getRandomInt = Helpers.getRandomInt;

  /**
   * Латинский словарь в духе Lorem ipsum: реальные слова, случайный порядок.
   * @type {readonly string[]}
   */
  const LATIN_WORDS = Object.freeze([
    "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
    "sed", "eiusmod", "tempor", "incididunt", "labore", "dolore", "magna", "aliqua",
    "enim", "minim", "veniam", "quis", "nostrud", "exercitation", "ullamco", "laboris",
    "nisi", "aliquip", "commodo", "consequat", "duis", "aute", "irure", "reprehenderit",
    "voluptate", "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur",
    "sint", "occaecat", "cupidatat", "proident", "sunt", "culpa", "officia", "deserunt",
    "mollit", "anim", "laborum", "perspiciatis", "unde", "omnis", "iste", "natus",
    "error", "voluptatem", "accusantium", "doloremque", "totam", "aperiam", "eaque",
    "ipsa", "quae", "illo", "inventore", "veritatis", "quasi", "architecto", "beatae",
    "vitae", "dicta", "explicabo", "nemo", "ipsam", "quia", "voluptas", "aspernatur",
    "odit", "fugit", "consequuntur", "magni", "dolores", "eos", "ratione", "sequi",
    "nesciunt", "neque", "porro", "quisquam", "dolorem", "adipisci", "numquam", "eius",
    "modi", "tempora", "incidunt", "magnam", "quaerat", "minima", "nostrum",
    "exercitationem", "ullam", "corporis", "suscipit", "laboriosam", "aliquid",
    "commodi", "consequatur", "autem", "iure", "quam", "nihil", "molestiae", "illum",
    "vero", "accusamus", "iusto", "odio", "dignissimos", "ducimus", "blanditiis",
    "praesentium", "voluptatum", "deleniti", "atque", "corrupti", "quos", "quas",
    "molestias", "excepturi", "occaecati", "cupiditate", "provident", "similique",
    "mollitia", "animi", "dolorum", "fuga", "harum", "quidem", "rerum", "facilis",
    "expedita", "distinctio", "nam", "libero", "tempore", "soluta", "nobis", "eligendi",
    "optio", "cumque", "impedit", "minus", "quod", "maxime", "placeat", "facere",
    "possimus", "assumenda", "repellendus", "temporibus", "quibusdam", "officiis",
    "debitis", "necessitatibus", "saepe", "eveniet", "voluptates", "repudiandae",
    "recusandae", "itaque", "earum", "tenetur", "sapiente", "delectus", "reiciendis",
    "voluptatibus", "maiores", "alias", "perferendis", "doloribus", "asperiores", "repellat",
    "a", "ad", "ab", "et", "ex", "in", "ut", "non", "cum", "de", "se", "si", "id", "ac",
  ]);

  /**
   * Понятные русские слова. Предложения из них бессмысленные, как у Lorem ipsum.
   * @type {readonly string[]}
   */
  const CYRILLIC_WORDS = Object.freeze([
    "далеко", "горы", "страна", "буквы", "текст", "океан", "волна", "берег", "песок",
    "камень", "река", "озеро", "лес", "поле", "дорога", "тропа", "мост", "город",
    "улица", "дом", "окно", "дверь", "комната", "стол", "стул", "лампа", "книга",
    "страница", "строка", "слово", "буква", "фраза", "мысль", "идея", "вопрос",
    "ответ", "правда", "сказка", "история", "легенда", "герой", "путь", "цель",
    "шаг", "время", "утро", "вечер", "ночь", "день", "месяц", "год", "сезон",
    "ветер", "дождь", "снег", "солнце", "небо", "звезда", "облако", "тишина",
    "звук", "голос", "песня", "музыка", "цвет", "свет", "тень", "форма", "линия",
    "круг", "точка", "знак", "число", "сумма", "цена", "товар", "заказ", "клиент",
    "договор", "документ", "отчёт", "письмо", "адрес", "имя", "дата", "номер",
    "статус", "заголовок", "описание", "список", "таблица", "файл", "папка",
    "архив", "версия", "проверка", "ошибка", "результат", "условие", "причина",
    "решение", "задача", "проект", "план", "срок", "качество", "группа", "компания",
    "офис", "встреча", "совет", "просьба", "отказ", "согласие", "событие", "новость",
    "статья", "журнал", "автор", "заметка", "пример", "правило", "способ", "метод",
    "инструмент", "ресурс", "бюджет", "риск", "факт", "вывод", "начало", "конец",
    "середина", "граница", "область", "центр", "край", "север", "юг", "восток",
    "запад", "море", "остров", "долина", "холм", "сад", "дерево", "лист", "цветок",
    "птица", "кот", "пёс", "конь", "молоко", "хлеб", "вода", "чай", "кофе", "сахар",
    "соль", "масло", "суп", "яблоко", "ягода", "рынок", "магазин", "площадь",
    "вокзал", "поезд", "билет", "паспорт", "сумка", "ключ", "замок", "карта",
    "компас", "фонарь", "костёр", "палатка", "рассвет", "закат", "туман", "роса",
    "иней", "гроза", "молния", "радуга", "горизонт", "расстояние", "глубина",
    "высота", "ширина", "длина", "вес", "размер", "материал", "ткань", "стекло",
    "металл", "бумага", "краска", "кисть", "рисунок", "картина", "рамка", "альбом",
    "фото", "камера", "плёнка", "кадр", "сцена", "роль", "актёр", "театр", "зал",
    "ёлка", "мёд", "объём", "подъём", "ещё", "и", "в", "на", "не", "но", "а", "к",
    "с", "о", "у", "по", "из", "за", "от", "до", "для", "или", "как", "это", "уже",
    "там", "здесь", "тогда", "потом", "снова", "рядом", "между", "после", "перед",
    "через", "около", "люди", "работа", "жизнь", "сила", "мир", "дело", "место",
    "рука", "глаз", "друг", "семья", "ребёнок", "учитель", "школа", "урок", "знание",
  ]);

  /**
   * @typedef {"cyrillic" | "latin"} LoremAlphabet
   * @typedef {"words" | "sentences" | "line" | "paragraphs" | "numbers"} LoremUnit
   */

  /**
   * @typedef {Object} LoremOptions
   * @property {LoremAlphabet} alphabet
   * @property {LoremUnit} unit
   * @property {number} wordCount
   * @property {number} sentenceCount
   * @property {number} lineLength
 * @property {number} paragraphCount
 * @property {number} numberCount
 * @property {boolean} removeSpaces
 * @property {boolean} withDigits
 * @property {readonly string[]} extraSymbols
 * @property {readonly string[]} excludedSymbols
 */

  /**
   * Ограничивает целое заданным диапазоном.
   * @param {string | undefined} raw
   * @param {number} fallback
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  function readCount(raw, fallback, min, max) {
    const parsed = Number.parseInt(String(raw ?? ""), 10);

    if (!Number.isFinite(parsed)) {
      return fallback;
    }

    return Math.min(max, Math.max(min, parsed));
  }

  /**
   * Возвращает слово, отличное от предыдущего, если словарь это позволяет.
   * @param {readonly string[]} words
   * @param {string} previous
   * @returns {string}
   */
  function pickWord(words, previous) {
    const word = words[getRandomInt(0, words.length - 1)];

    if (words.length === 1 || word !== previous) {
      return word;
    }

    const index = words.indexOf(word);
    return words[(index + 1) % words.length];
  }

  /**
   * Убирает исключённые символы из словаря.
   * @param {readonly string[]} words
   * @param {ReadonlySet<string>} excluded
   * @returns {string[]}
   */
  function prepareWords(words, excluded) {
    /** @type {string[]} */
    const prepared = [];
    const seen = new Set();

    words.forEach((word) => {
      const clean = excluded.size === 0
        ? word
        : [...word].filter((symbol) => !excluded.has(symbol)).join("");

      if (!clean || seen.has(clean)) {
        return;
      }

      seen.add(clean);
      prepared.push(clean);
    });

    return prepared;
  }

  /**
   * Оставляет символы, которые действительно можно вставить.
   * @param {readonly string[]} extras
   * @param {ReadonlySet<string>} excluded
   * @param {boolean} dropSpaces
   * @returns {string[]}
   */
  function usableExtras(extras, excluded, dropSpaces) {
    /** @type {string[]} */
    const unique = [];

    extras.forEach((symbol) => {
      if (!symbol || excluded.has(symbol) || unique.includes(symbol)) {
        return;
      }

      if (dropSpaces && /\s/u.test(symbol)) {
        return;
      }

      unique.push(symbol);
    });

    return unique;
  }

  /**
   * Источник символов: слова по очереди, между ними пробел.
   * @param {readonly string[]} words
   * @param {boolean} dropSpaces
   * @returns {() => string}
   */
  function createCharSource(words, dropSpaces) {
    /** @type {string[]} */
    let queue = [];
    let cursor = 0;
    let started = false;
    let previous = "";

    /**
     * Кладёт в очередь следующее слово.
     * @returns {void}
     */
    function appendWord() {
      const word = pickWord(words, previous);
      previous = word;

      if (started && !dropSpaces) {
        queue.push(" ");
      }

      started = true;

      for (const symbol of word) {
        queue.push(symbol);
      }
    }

    return function nextChar() {
      if (cursor >= queue.length) {
        queue = [];
        cursor = 0;
        appendWord();
      }

      const symbol = queue[cursor] ?? "";
      cursor += 1;
      return symbol;
    };
  }

  /**
   * Берёт символ, который не является пробелом.
   * @param {() => string} nextChar
   * @returns {string}
   */
  function nextVisibleChar(nextChar) {
    for (let guard = 0; guard < 40; guard += 1) {
      const symbol = nextChar();

      if (symbol !== " ") {
        return symbol;
      }
    }

    return nextChar();
  }

/**
 * Проверяет, занят ли уже диапазон символов.
 * @param {number} start
 * @param {number} size
 * @param {readonly boolean[]} taken
 * @returns {boolean}
 */
function rangeTaken(start, size, taken) {
  for (let index = start; index < start + size; index += 1) {
    if (taken[index]) {
      return true;
    }
  }

  return false;
}

/**
 * Подменяет куски строки добавленными символами и сохраняет длину.
 * @param {string} text
 * @param {readonly string[]} extras
 * @returns {string}
 */
function overwriteExtras(text, extras) {
  const fitting = extras.filter((symbol) => symbol.length > 0 && symbol.length <= text.length);

  if (fitting.length === 0 || text.length === 0) {
    return text;
  }

  const taken = Array.from({ length: text.length }, () => false);
  let result = text;

  /**
   * Записывает символ на свободное место.
   * @param {string} symbol
   * @returns {void}
   */
  function writeSymbol(symbol) {
    const size = symbol.length;
    const room = result.length - size;
    const startTry = getRandomInt(0, room);

    for (let step = 0; step <= room; step += 1) {
      const start = (startTry + step) % (room + 1);

      if (rangeTaken(start, size, taken)) {
        continue;
      }

      result = result.slice(0, start) + symbol + result.slice(start + size);

      for (let index = start; index < start + size; index += 1) {
        taken[index] = true;
      }

      return;
    }
  }

  fitting.forEach((symbol) => {
    writeSymbol(symbol);
  });

  const repeats = Math.floor(text.length / 40);

  for (let index = 0; index < repeats; index += 1) {
    writeSymbol(fitting[getRandomInt(0, fitting.length - 1)]);
  }

  return result;
}

/**
 * Собирает одну строку ровно указанной длины.
 * @param {number} length
 * @param {() => string} nextChar
 * @param {readonly string[]} extras
 * @param {readonly string[]} digits
 * @returns {string}
 */
function buildLine(length, nextChar, extras, digits) {
  /** @type {string[]} */
  const units = [];

  while (units.length < length) {
    const remaining = length - units.length;
    const symbol = remaining === 1 ? nextVisibleChar(nextChar) : nextChar();

    if (symbol.length === 0 || symbol.length > remaining) {
      break;
    }

    units.push(symbol);
  }

  return overwriteExtras(sprinkleDigitsFixed(units.join(""), digits), extras);
}

  /**
   * Собирает список слов.
   * @param {number} count
   * @param {readonly string[]} words
   * @param {boolean} dropSpaces
   * @returns {string}
   */
  function buildWordList(count, words, dropSpaces) {
    /** @type {string[]} */
    const picked = [];
    let previous = "";

    while (picked.length < count) {
      const word = pickWord(words, previous);
      previous = word;
      picked.push(word);
    }

    return picked.join(dropSpaces ? "" : " ");
  }

  /**
   * Собирает одно предложение: слова, иногда запятая, точка в конце.
   * @param {readonly string[]} words
   * @param {ReadonlySet<string>} excluded
   * @param {boolean} dropSpaces
   * @returns {string}
   */
  function buildSentence(words, excluded, dropSpaces) {
    const count = getRandomInt(5, 12);
    /** @type {string[]} */
    const picked = [];
    let previous = "";

    while (picked.length < count) {
      const word = pickWord(words, previous);
      previous = word;
      picked.push(word);
    }

    const canUseComma = !dropSpaces && !excluded.has(",") && picked.length > 4;

    if (canUseComma && getRandomInt(0, 2) === 0) {
      const commaAt = getRandomInt(1, picked.length - 2);
      picked[commaAt] = `${picked[commaAt]},`;
    }

    const sentence = picked.join(dropSpaces ? "" : " ");
    const capitalized = sentence.charAt(0).toUpperCase() + sentence.slice(1);

    if (excluded.has(".")) {
      return capitalized;
    }

    return `${capitalized}.`;
  }

  /**
   * Собирает несколько предложений подряд.
   * @param {number} count
   * @param {readonly string[]} words
   * @param {ReadonlySet<string>} excluded
   * @param {boolean} dropSpaces
   * @returns {string}
   */
  function buildSentenceList(count, words, excluded, dropSpaces) {
    /** @type {string[]} */
    const sentences = [];

    for (let index = 0; index < count; index += 1) {
      sentences.push(buildSentence(words, excluded, dropSpaces));
    }

    return sentences.join(dropSpaces ? "" : " ");
  }

  /**
   * Собирает абзацы из нескольких предложений, разделённые пустой строкой.
   * @param {number} count
   * @param {readonly string[]} words
   * @param {ReadonlySet<string>} excluded
   * @param {boolean} dropSpaces
   * @returns {string}
   */
  function buildParagraphList(count, words, excluded, dropSpaces) {
    /** @type {string[]} */
    const paragraphs = [];

    for (let index = 0; index < count; index += 1) {
      const sentenceCount = getRandomInt(3, 6);
      paragraphs.push(buildSentenceList(sentenceCount, words, excluded, dropSpaces));
    }

    return paragraphs.join("\n\n");
  }

/**
 * Оставляет цифры, которые не попали в список исключений.
 * @param {ReadonlySet<string>} excluded
 * @returns {string[]}
 */
function availableDigits(excluded) {
  return ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].filter((digit) => !excluded.has(digit));
}

/**
 * Случайная цифра из доступных.
 * @param {readonly string[]} digits
 * @returns {string}
 */
function pickDigit(digits) {
  return digits[getRandomInt(0, digits.length - 1)];
}

/**
 * Собирает группу из 1–3 цифр.
 * @param {readonly string[]} digits
 * @returns {string}
 */
function pickDigitGroup(digits) {
  const length = getRandomInt(1, 3);
  let group = "";

  for (let index = 0; index < length; index += 1) {
    group += pickDigit(digits);
  }

  return group;
}

/**
 * Подмешивает цифры в текст, не меняя его длину.
 * @param {string} text
 * @param {readonly string[]} digits
 * @returns {string}
 */
function sprinkleDigitsFixed(text, digits) {
  if (text.length === 0 || digits.length === 0) {
    return text;
  }

  const chars = text.split("");
  const count = Math.max(1, Math.floor(text.length / 20));

  for (let index = 0; index < count; index += 1) {
    chars[getRandomInt(0, chars.length - 1)] = pickDigit(digits);
  }

  return chars.join("");
}

/**
 * Вставляет группы цифр в случайные места текста.
 * @param {string} text
 * @param {readonly string[]} digits
 * @returns {string}
 */
function sprinkleDigits(text, digits) {
  if (text.length === 0 || digits.length === 0) {
    return text;
  }

  const chars = [...text];
  const count = Math.max(1, Math.floor(Math.max(chars.length, 1) / 24));

  for (let index = 0; index < count; index += 1) {
    const at = getRandomInt(0, chars.length);
    chars.splice(at, 0, pickDigitGroup(digits));
  }

  return chars.join("");
}

/**
 * Собирает только числа. Каждое число — от 1 до 5 цифр.
 * @param {number} count
 * @param {readonly string[]} digits
 * @param {boolean} dropSpaces
 * @returns {string}
 */
function buildNumbers(count, digits, dropSpaces) {
  /** @type {string[]} */
  const numbers = [];
  const nonZero = digits.filter((digit) => digit !== "0");

  for (let index = 0; index < count; index += 1) {
    const length = getRandomInt(1, 5);
    let number = "";

    for (let digitIndex = 0; digitIndex < length; digitIndex += 1) {
      const pool = digitIndex === 0 && length > 1 && nonZero.length > 0 ? nonZero : digits;
      number += pool[getRandomInt(0, pool.length - 1)];
    }

    numbers.push(number);
  }

  return numbers.join(dropSpaces ? "" : " ");
}

/**
 * Вставляет символы в готовый текст: каждый хотя бы один раз.
   * @param {string} text
   * @param {readonly string[]} extras
   * @returns {string}
   */
  function insertExtras(text, extras) {
    if (extras.length === 0) {
      return text;
    }

    const chars = [...text];

    if (chars.length === 0) {
      return extras.join("");
    }

    extras.forEach((symbol) => {
      const index = getRandomInt(0, chars.length);
      chars.splice(index, 0, symbol);
    });

    const repeats = Math.floor(chars.length / 40);

    for (let index = 0; index < repeats; index += 1) {
      const symbol = extras[getRandomInt(0, extras.length - 1)];
      const at = getRandomInt(0, chars.length);
      chars.splice(at, 0, symbol);
    }

    return chars.join("");
  }

  /**
   * Заполняет результат только добавленными символами, если словарь опустел.
   * @param {LoremOptions} options
   * @param {readonly string[]} extras
   * @returns {string}
   */
  function fillFromExtras(options, extras) {
    if (options.unit === "line") {
      let text = "";

      while (text.length < options.lineLength) {
        text += extras[getRandomInt(0, extras.length - 1)];
      }

      return text.slice(0, options.lineLength);
    }

    const count = options.unit === "words"
      ? options.wordCount
      : options.unit === "sentences"
        ? options.sentenceCount
        : options.paragraphCount;
    let text = "";
    const target = Math.max(count, extras.length);

    for (let index = 0; index < target; index += 1) {
      text += extras[index % extras.length];
    }

    return text;
  }

  /**
   * Собирает случайный текст по принципу Lorem ipsum.
   * Латиница берётся из классического словаря, кириллица — из понятных русских слов.
   * Предложение — 5–12 слов с заглавной и точкой, абзац — 3–6 предложений.
   * @param {LoremOptions} options
   * @returns {string}
   */
  function generateLoremText(options) {
    const excluded = new Set(options.excludedSymbols);
    const dropSpaces = options.removeSpaces || excluded.has(" ");
    const extras = usableExtras(options.extraSymbols, excluded, dropSpaces);
    const dictionary = options.alphabet === "latin" ? LATIN_WORDS : CYRILLIC_WORDS;
    const words = prepareWords(dictionary, excluded);

    const digits = options.withDigits ? availableDigits(excluded) : [];

    if (options.unit === "numbers") {
      const numberDigits = availableDigits(excluded);

      if (numberDigits.length === 0) {
        throw new Error("Не из чего собрать числа: все цифры исключены.");
      }

      return buildNumbers(options.numberCount, numberDigits, dropSpaces);
    }

    if (words.length === 0 && extras.length === 0 && digits.length === 0) {
      throw new Error("Не из чего собрать текст: все символы слов исключены.");
    }

    if (words.length === 0) {
      const filled = fillFromExtras(options, extras.length > 0 ? extras : digits);
      return options.withDigits ? sprinkleDigits(filled, digits) : filled;
    }

    if (options.unit === "line") {
      const nextChar = createCharSource(words, dropSpaces);
      return buildLine(options.lineLength, nextChar, extras, digits);
    }

    const plain = options.unit === "words"
      ? buildWordList(options.wordCount, words, dropSpaces)
      : options.unit === "sentences"
        ? buildSentenceList(options.sentenceCount, words, excluded, dropSpaces)
        : buildParagraphList(options.paragraphCount, words, excluded, dropSpaces);

    return sprinkleDigits(insertExtras(plain, extras), digits);
  }

  /**
   * Приводит значение формы к режиму генерации.
   * @param {string | undefined} unit
   * @returns {LoremUnit}
   */
  function parseUnit(unit) {
    if (unit === "words" || unit === "sentences" || unit === "line" || unit === "paragraphs" || unit === "numbers") {
      return unit;
    }

    return "line";
  }

  /**
   * Приводит значение формы к алфавиту.
   * @param {string | undefined} alphabet
   * @returns {LoremAlphabet}
   */
  function parseAlphabet(alphabet) {
    if (alphabet === "latin") {
      return "latin";
    }

    return "cyrillic";
  }

  /** @type {import("./types.js").HelperDefinition} */
  const loremHelper = {
    id: "lorem",
    title: "Случайный текст",
    description:
      "Текст в духе Lorem ipsum. Латиница собирается из классических слов, кириллица — из понятных русских. Формат: слова, предложения, строка заданной длины, абзацы или только числа. Можно подмешать цифры, убрать пробелы, добавить или исключить отдельные символы.",
    fields: [
      {
        name: "alphabet",
        type: "select",
        label: "Алфавит",
        defaultValue: "cyrillic",
        options: [
          { value: "cyrillic", label: "Кириллица" },
          { value: "latin", label: "Латиница" },
        ],
      },
      {
        name: "unit",
        type: "select",
        label: "Формат",
        defaultValue: "line",
        options: [
          { value: "words", label: "Слова" },
          { value: "sentences", label: "Предложения" },
          { value: "line", label: "Строка" },
          { value: "paragraphs", label: "Абзацы" },
          { value: "numbers", label: "Числа" },
        ],
      },
      {
        name: "wordCount",
        type: "number",
        label: "Количество слов",
        defaultValue: "24",
        min: 1,
        max: 500,
        showWhen: { field: "unit", value: "words" },
      },
      {
        name: "sentenceCount",
        type: "number",
        label: "Количество предложений",
        defaultValue: "5",
        min: 1,
        max: 80,
        showWhen: { field: "unit", value: "sentences" },
      },
      {
        name: "lineLength",
        type: "number",
        label: "Длина строки",
        defaultValue: "255",
        min: 1,
        max: 20000,
        showWhen: { field: "unit", value: "line" },
      },
      {
        name: "paragraphCount",
        type: "number",
        label: "Количество абзацев",
        defaultValue: "3",
        min: 1,
        max: 40,
        showWhen: { field: "unit", value: "paragraphs" },
      },
      {
        name: "numberCount",
        type: "number",
        label: "Количество чисел",
        defaultValue: "10",
        min: 1,
        max: 1000,
        showWhen: { field: "unit", value: "numbers" },
      },
      {
        name: "removeSpaces",
        type: "checkbox",
        label: "Убрать пробелы",
        defaultValue: "0",
      },
      {
        name: "withDigits",
        type: "checkbox",
        label: "Добавлять цифры",
        defaultValue: "0",
      },
      {
        name: "extraSymbols",
        type: "tags",
        label: "Добавить символы",
        defaultValue: "",
        placeholder: "Символ, затем пробел или запятая",
      },
      {
        name: "excludedSymbols",
        type: "tags",
        label: "Исключить символы",
        defaultValue: "",
        placeholder: "Символ, затем пробел или запятая",
      },
    ],
    resultFields: [
      { key: "text", label: "Текст" },
    ],
    generate: (values) => {
      const text = generateLoremText({
        alphabet: parseAlphabet(values.alphabet),
        unit: parseUnit(values.unit),
        wordCount: readCount(values.wordCount, 24, 1, 500),
        sentenceCount: readCount(values.sentenceCount, 5, 1, 80),
        lineLength: readCount(values.lineLength, 255, 1, 20000),
        paragraphCount: readCount(values.paragraphCount, 3, 1, 40),
        numberCount: readCount(values.numberCount, 10, 1, 1000),
        removeSpaces: values.removeSpaces === "1",
        withDigits: values.withDigits === "1",
        extraSymbols: [...(values.extraSymbols ?? "")],
        excludedSymbols: [...(values.excludedSymbols ?? "")],
      });

      return {
        text,
      };
    },
  };

  Helpers.generateLoremText = generateLoremText;
  Helpers.loremHelper = loremHelper;
})(globalThis.Helpers = globalThis.Helpers || {});
