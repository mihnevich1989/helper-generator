(function (Helpers) {
  const INDENT = "  ";
  const TOKEN_PATTERN =
    /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<\/[^>]+>|<[^>]+>|[^<]+/g;

  /**
   * Снимает экранирование типовых escape-последовательностей.
   * @param {string} value
   * @returns {string}
   */
  function unescapeString(value) {
    return value.replace(/\\([nrt"'\\])/g, (_match, symbol) => {
      /** @type {Record<string, string>} */
      const escapes = {
        n: "\n",
        r: "\r",
        t: "\t",
        '"': '"',
        "'": "'",
        "\\": "\\",
      };

      return escapes[symbol] ?? symbol;
    });
  }

  /**
   * Если в тексте нет настоящих переносов, но есть `\n` / `\t`, разворачивает их.
   * @param {string} value
   * @returns {string}
   */
  function expandEscapedWhitespace(value) {
    if (value.includes("\n") || value.includes("\r")) {
      return value;
    }

    if (!value.includes("\\n") && !value.includes("\\t") && !value.includes("\\r")) {
      return value;
    }

    return unescapeString(value);
  }

  /**
   * Извлекает строки из массивоподобного текста с кавычками.
   * @param {string} source
   * @returns {string[]}
   */
  function extractQuotedStrings(source) {
    /** @type {string[]} */
    const items = [];
    let index = 0;

    while (index < source.length) {
      const quote = source[index];

      if (quote !== '"' && quote !== "'") {
        index += 1;
        continue;
      }

      let value = "";
      index += 1;

      while (index < source.length) {
        const current = source[index];

        if (current === "\\") {
          const next = source[index + 1] ?? "";
          value += unescapeString(`\\${next}`);
          index += 2;
          continue;
        }

        if (current === quote) {
          items.push(value);
          index += 1;
          break;
        }

        value += current;
        index += 1;
      }
    }

    return items;
  }

  /**
   * Определяет, похож ли ввод на массив или конкатенацию строк.
   * @param {string} raw
   * @returns {boolean}
   */
  function looksLikeArray(raw) {
    const trimmed = raw.trim();

    if (
      trimmed.startsWith("<") ||
      trimmed.startsWith("&lt;") ||
      trimmed.startsWith("<?xml") ||
      trimmed.startsWith("<!--")
    ) {
      return false;
    }

    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      return true;
    }

    return (
      /String\s*\[\s*\]/.test(trimmed) ||
      /\[\s*\]\s*\{/.test(trimmed) ||
      /=\s*\{/.test(trimmed) ||
      /new\s+\w+\s*\[\s*\]/.test(trimmed) ||
      /\+\s*["']/.test(trimmed)
    );
  }

  /**
   * Пытается прочитать вход как JSON, массив или склейку строк.
   * @param {string} raw
   * @returns {string[] | null}
   */
  function parseArrayItems(raw) {
    try {
      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item));
      }

      if (typeof parsed === "string") {
        return [parsed];
      }
    } catch {
      // Не JSON — пробуем разобрать кавычки вручную.
    }

    if (!looksLikeArray(raw)) {
      return null;
    }

    const items = extractQuotedStrings(raw);

    return items.length > 0 ? items : null;
  }

  /**
   * Декодирует HTML-сущности, если в тексте нет «живых» тегов.
   * @param {string} value
   * @returns {string}
   */
  function decodeHtmlEntities(value) {
    if (value.includes("<") || !value.includes("&lt;")) {
      return value;
    }

    const textarea = document.createElement("textarea");
    textarea.innerHTML = value;

    return textarea.value;
  }

  /**
   * @typedef {Object} XmlTagRead
   * @property {string} name
   * @property {"open" | "close"} type
   * @property {boolean} selfClosing
   * @property {number} end
   */

  /**
   * Читает тег с учётом кавычек в атрибутах.
   * @param {string} source
   * @param {number} start
   * @returns {XmlTagRead | null}
   */
  function readTag(source, start) {
    if (source[start] !== "<") {
      return null;
    }

    let index = start + 1;
    const isClose = source[index] === "/";

    if (isClose) {
      index += 1;
    }

    const nameStart = index;

    while (index < source.length && /[\w:.-]/.test(source[index] ?? "")) {
      index += 1;
    }

    const name = source.slice(nameStart, index);

    if (!name) {
      return null;
    }

    let quote = "";

    while (index < source.length) {
      const current = source[index] ?? "";

      if (quote) {
        if (current === quote) {
          quote = "";
        }

        index += 1;
        continue;
      }

      if (current === '"' || current === "'") {
        quote = current;
        index += 1;
        continue;
      }

      if (current === "/" && source[index + 1] === ">") {
        return { name, type: isClose ? "close" : "open", selfClosing: true, end: index + 2 };
      }

      if (current === ">") {
        return { name, type: isClose ? "close" : "open", selfClosing: false, end: index + 1 };
      }

      index += 1;
    }

    return null;
  }

  /**
   * Пропускает пробелы и закрывающую скобку лога `[xml]`.
   * @param {string} source
   * @param {number} index
   * @returns {number}
   */
  function skipTrailingBracket(source, index) {
    let next = index;

    while (next < source.length && /\s/.test(source[next] ?? "")) {
      next += 1;
    }

    if (source[next] === "]") {
      return next + 1;
    }

    return index;
  }

  /**
   * Ищет начало XML-документа в произвольном тексте.
   * @param {string} source
   * @param {number} from
   * @returns {number}
   */
  function findXmlStart(source, from) {
    for (let index = from; index < source.length; index += 1) {
      if (source.startsWith("<?xml", index) || source.startsWith("<?XML", index)) {
        return index;
      }

      if (source[index] === "<" && /[A-Za-z_:]/.test(source[index + 1] ?? "")) {
        return index;
      }
    }

    return -1;
  }

  /**
   * Читает один XML-документ от declaration или корневого тега.
   * @param {string} source
   * @param {number} start
   * @returns {{ xml: string, end: number } | null}
   */
  function readXmlDocument(source, start) {
    let index = start;

    if (source.startsWith("<?xml", index) || source.startsWith("<?XML", index)) {
      const declarationEnd = source.indexOf("?>", index);

      if (declarationEnd === -1) {
        return null;
      }

      index = declarationEnd + 2;

      while (index < source.length && /\s/.test(source[index] ?? "")) {
        index += 1;
      }
    }

    const root = readTag(source, index);

    if (!root || root.type === "close") {
      return null;
    }

    if (root.selfClosing) {
      return { xml: source.slice(start, root.end), end: skipTrailingBracket(source, root.end) };
    }

    let depth = 1;
    index = root.end;

    while (index < source.length && depth > 0) {
      const nextTagStart = source.indexOf("<", index);

      if (nextTagStart === -1) {
        return null;
      }

      if (source.startsWith("<!--", nextTagStart)) {
        const commentEnd = source.indexOf("-->", nextTagStart + 4);

        if (commentEnd === -1) {
          return null;
        }

        index = commentEnd + 3;
        continue;
      }

      if (source.startsWith("<![CDATA[", nextTagStart)) {
        const cdataEnd = source.indexOf("]]>", nextTagStart + 9);

        if (cdataEnd === -1) {
          return null;
        }

        index = cdataEnd + 3;
        continue;
      }

      if (source.startsWith("<?", nextTagStart)) {
        const instructionEnd = source.indexOf("?>", nextTagStart + 2);

        if (instructionEnd === -1) {
          return null;
        }

        index = instructionEnd + 2;
        continue;
      }

      const tag = readTag(source, nextTagStart);

      if (!tag) {
        return null;
      }

      if (tag.type === "close" && tag.name === root.name) {
        depth -= 1;
      } else if (tag.type === "open" && tag.name === root.name && !tag.selfClosing) {
        depth += 1;
      }

      index = tag.end;
    }

    if (depth !== 0) {
      return null;
    }

    return { xml: source.slice(start, index), end: skipTrailingBracket(source, index) };
  }

  /**
   * @typedef {Object} XmlDocumentSlice
   * @property {string} xml
   * @property {number} start
   * @property {number} end
   */

  /**
   * @typedef {Object} XmlValidationError
   * @property {string} message
   * @property {number} index
   * @property {number} length
   * @property {number} line
   * @property {number} column
   * @property {string} [expected]
   */

  /**
   * Достаёт XML-документы вместе со смещением в исходном тексте.
   * @param {string} raw
   * @returns {XmlDocumentSlice[]}
   */
  function extractXmlDocumentSlices(raw) {
    /** @type {XmlDocumentSlice[]} */
    const slices = [];
    let index = 0;

    while (index < raw.length) {
      const start = findXmlStart(raw, index);

      if (start === -1) {
        break;
      }

      const document = readXmlDocument(raw, start);

      if (!document) {
        index = start + 1;
        continue;
      }

      slices.push({ xml: document.xml, start, end: document.end });
      index = document.end;
    }

    return slices;
  }

  /**
   * Достаёт все XML-документы из лога, скобок `[xml]` и смешанного текста.
   * @param {string} raw
   * @returns {string[]}
   */
  function extractXmlDocuments(raw) {
    return extractXmlDocumentSlices(raw).map((slice) => slice.xml);
  }

  /**
   * Считает строку и колонку по индексу в тексте.
   * @param {string} source
   * @param {number} index
   * @returns {{ line: number, column: number }}
   */
  function getLineColumn(source, index) {
    let line = 1;
    let column = 1;
    const limit = Math.min(index, source.length);

    for (let offset = 0; offset < limit; offset += 1) {
      if (source[offset] === "\n") {
        line += 1;
        column = 1;
      } else {
        column += 1;
      }
    }

    return { line, column };
  }

  /**
   * Собирает описание ошибки XML.
   * @param {string} source
   * @param {number} index
   * @param {number} length
   * @param {string} message
   * @param {string} [expected]
   * @returns {XmlValidationError}
   */
  function createValidationError(source, index, length, message, expected) {
    const safeIndex = Math.max(0, Math.min(index, source.length));
    const position = getLineColumn(source, safeIndex);

    return {
      message,
      index: safeIndex,
      length: Math.max(length, 0),
      line: position.line,
      column: position.column,
      expected: expected ?? "",
    };
  }

  /**
   * Сдвигает ошибку на смещение исходного фрагмента.
   * @param {XmlValidationError} error
   * @param {number} offset
   * @param {string} source
   * @returns {XmlValidationError}
   */
  function shiftValidationError(error, offset, source) {
    return createValidationError(
      source,
      error.index + offset,
      error.length,
      error.message,
      error.expected,
    );
  }

  /**
   * Проверяет один тег: скобки, имя и кавычки атрибутов.
   * @param {string} xml
   * @param {number} start
   * @returns {{ type: "open" | "close" | "empty", name: string, start: number, end: number } | { error: XmlValidationError }}
   */
  function validateTag(xml, start) {
    let index = start + 1;

    if (index >= xml.length) {
      return {
        error: createValidationError(xml, start, 1, "Не закрыта скобка тега. Ожидается имя тега и >."),
      };
    }

    const isClose = xml[index] === "/";

    if (isClose) {
      index += 1;
    }

    if (index >= xml.length || !/[A-Za-z_:]/.test(xml[index] ?? "")) {
      return {
        error: createValidationError(xml, start, 1, "После < ожидается имя тега."),
      };
    }

    const nameStart = index;

    while (index < xml.length && /[\w:.-]/.test(xml[index] ?? "")) {
      index += 1;
    }

    const name = xml.slice(nameStart, index);

    if (isClose) {
      while (index < xml.length && /\s/.test(xml[index] ?? "")) {
        index += 1;
      }

      if (xml[index] !== ">") {
        return {
          error: createValidationError(
            xml,
            start,
            Math.max(index - start, name.length + 2),
            `Не закрыт закрывающий тег </${name}>. Ожидается >.`,
          ),
        };
      }

      return { type: "close", name, start, end: index + 1 };
    }

    while (index < xml.length) {
      while (index < xml.length && /\s/.test(xml[index] ?? "")) {
        index += 1;
      }

      if (index >= xml.length) {
        return {
          error: createValidationError(
            xml,
            start,
            xml.length - start,
            `Не закрыта скобка тега <${name}>. Ожидается >.`,
          ),
        };
      }

      if (xml[index] === ">") {
        return { type: "open", name, start, end: index + 1 };
      }

      if (xml[index] === "/" && xml[index + 1] === ">") {
        return { type: "empty", name, start, end: index + 2 };
      }

      if (xml[index] === "<") {
        return {
          error: createValidationError(
            xml,
            start,
            Math.max(index - start, 1),
            `Не закрыта скобка тега <${name}>. Ожидается > перед следующим <.`,
          ),
        };
      }

      if (!/[A-Za-z_:]/.test(xml[index] ?? "")) {
        return {
          error: createValidationError(
            xml,
            index,
            1,
            `Недопустимый символ в теге <${name}>. Ожидается атрибут или >.`,
          ),
        };
      }

      const attributeStart = index;

      while (index < xml.length && /[\w:.-]/.test(xml[index] ?? "")) {
        index += 1;
      }

      const attributeName = xml.slice(attributeStart, index);

      while (index < xml.length && /\s/.test(xml[index] ?? "")) {
        index += 1;
      }

      if (xml[index] !== "=") {
        return {
          error: createValidationError(
            xml,
            attributeStart,
            attributeName.length,
            `У атрибута ${attributeName} пропущено значение. Ожидается = и значение в кавычках.`,
          ),
        };
      }

      index += 1;

      while (index < xml.length && /\s/.test(xml[index] ?? "")) {
        index += 1;
      }

      const quote = xml[index];

      if (quote !== '"' && quote !== "'") {
        return {
          error: createValidationError(
            xml,
            index >= xml.length ? attributeStart : index,
            1,
            `У атрибута ${attributeName} пропущена кавычка. Ожидается " или '.`,
          ),
        };
      }

      const quoteIndex = index;
      index += 1;

      while (index < xml.length && xml[index] !== quote) {
        if (xml[index] === "<") {
          return {
            error: createValidationError(
              xml,
              quoteIndex,
              Math.max(index - quoteIndex, 1),
              `Не закрыта кавычка в атрибуте ${attributeName}. Ожидается ${quote}.`,
            ),
          };
        }

        index += 1;
      }

      if (index >= xml.length) {
        return {
          error: createValidationError(
            xml,
            quoteIndex,
            xml.length - quoteIndex,
            `Не закрыта кавычка в атрибуте ${attributeName}. Ожидается ${quote}.`,
          ),
        };
      }

      index += 1;
    }

    return {
      error: createValidationError(
        xml,
        start,
        xml.length - start,
        `Не закрыта скобка тега <${name}>. Ожидается >.`,
      ),
    };
  }

  /**
   * Проверяет один XML-документ на скобки, кавычки и пары тегов.
   * @param {string} xml
   * @returns {XmlValidationError | null}
   */
  function validateXmlDocument(xml) {
    /** @type {{ name: string, index: number }[]} */
    const stack = [];
    let index = 0;
    let sawRoot = false;

    while (index < xml.length && /[\s\[\]]/.test(xml[index] ?? "")) {
      index += 1;
    }

    while (index < xml.length) {
      if (xml.startsWith("<!--", index)) {
        const commentEnd = xml.indexOf("-->", index + 4);

        if (commentEnd === -1) {
          return createValidationError(xml, index, xml.length - index, "Не закрыт комментарий. Ожидается -->.");
        }

        index = commentEnd + 3;
        continue;
      }

      if (xml.startsWith("<![CDATA[", index)) {
        const cdataEnd = xml.indexOf("]]>", index + 9);

        if (cdataEnd === -1) {
          return createValidationError(xml, index, xml.length - index, "Не закрыт блок CDATA. Ожидается ]]>.");
        }

        index = cdataEnd + 3;
        continue;
      }

      if (xml.startsWith("<?", index)) {
        const instructionEnd = xml.indexOf("?>", index + 2);

        if (instructionEnd === -1) {
          return createValidationError(xml, index, 2, "Не закрыта XML-декларация. Ожидается ?>.");
        }

        index = instructionEnd + 2;
        continue;
      }

      if (xml[index] === "<") {
        const tag = validateTag(xml, index);

        if ("error" in tag) {
          return tag.error;
        }

        if (tag.type === "open") {
          if (stack.length === 0 && sawRoot) {
            return createValidationError(
              xml,
              tag.start,
              tag.name.length + 1,
              `Лишний корневой элемент <${tag.name}>. В XML должен быть один корень.`,
            );
          }

          stack.push({ name: tag.name, index: tag.start });
          sawRoot = true;
        } else if (tag.type === "close") {
          const current = stack[stack.length - 1];

          if (!current) {
            return createValidationError(
              xml,
              tag.start,
              tag.end - tag.start,
              `Лишний закрывающий тег </${tag.name}>. Открывающий тег не найден.`,
            );
          }

          if (current.name !== tag.name) {
            return createValidationError(
              xml,
              tag.start,
              tag.end - tag.start,
              `Закрывающий тег </${tag.name}> не совпадает с открытым <${current.name}>. Ожидается </${current.name}>.`,
            );
          }

          stack.pop();
        } else if (stack.length === 0) {
          if (sawRoot) {
            return createValidationError(
              xml,
              tag.start,
              tag.name.length + 1,
              `Лишний корневой элемент <${tag.name}>. В XML должен быть один корень.`,
            );
          }

          sawRoot = true;
        }

        index = tag.end;
        continue;
      }

      if (xml[index] === ">") {
        return createValidationError(
          xml,
          index,
          1,
          "Лишняя закрывающая скобка >. Возможно, пропущена открывающая <.",
        );
      }

      if (stack.length === 0 && sawRoot && !/[\s\[\]]/.test(xml[index] ?? "")) {
        return createValidationError(xml, index, 1, "Лишний текст после корневого элемента.");
      }

      index += 1;
    }

    if (stack.length > 0) {
      const opened = stack[stack.length - 1];
      const openedAt = getLineColumn(xml, opened.index);
      let insertAt = xml.length;

      while (insertAt > 0 && /[\s\]]/.test(xml[insertAt - 1] ?? "")) {
        insertAt -= 1;
      }

      return createValidationError(
        xml,
        insertAt,
        0,
        `Пропущен закрывающий тег </${opened.name}>. Тег <${opened.name}> открыт на строке ${openedAt.line}, колонке ${openedAt.column}.`,
        `</${opened.name}>`,
      );
    }

    if (!sawRoot) {
      return createValidationError(xml, 0, 1, "Не найден корневой элемент XML.");
    }

    return null;
  }

  /**
   * Проверяет вставленный текст: чистый XML или документы из лога.
   * @param {string} raw
   * @returns {XmlValidationError | null}
   */
  function validateXmlInput(raw) {
    const source = raw;

    if (!source.trim()) {
      return null;
    }

    const slices = extractXmlDocumentSlices(source);
    const firstStart = findXmlStart(source, 0);

    if (slices.length > 0) {
      if (firstStart !== -1 && firstStart < slices[0].start) {
        const leadingError = validateXmlDocument(source.slice(firstStart));

        if (leadingError) {
          return shiftValidationError(leadingError, firstStart, source);
        }
      }

      for (const slice of slices) {
        const error = validateXmlDocument(slice.xml);

        if (error) {
          return shiftValidationError(error, slice.start, source);
        }
      }

      const leftoverStart = slices[slices.length - 1]?.end ?? 0;
      const leftover = source.slice(leftoverStart);
      const leftoverXmlStart = leftover.indexOf("<");

      if (leftoverXmlStart !== -1) {
        const leftoverError = validateXmlDocument(leftover.slice(leftoverXmlStart));

        if (leftoverError) {
          return shiftValidationError(leftoverError, leftoverStart + leftoverXmlStart, source);
        }
      }

      return null;
    }

    const resolved = resolveXmlSource(source.trim());

    if (resolved.trim()) {
      const error = validateXmlDocument(resolved);

      if (!error) {
        return null;
      }

      const trimOffset = source.indexOf(resolved);

      if (trimOffset !== -1) {
        return shiftValidationError(error, trimOffset, source);
      }

      return error;
    }

    const start = findXmlStart(source, 0);

    if (start === -1) {
      return createValidationError(source, 0, 1, "Не найден XML. Ожидается тег, начинающийся с <.");
    }

    const error = validateXmlDocument(source.slice(start));

    return error ? shiftValidationError(error, start, source) : null;
  }

/**
 * Форматирует список XML-документов.
 * @param {string[]} documents
 * @param {string[]} [filters]
 * @returns {string}
 */
function formatDocuments(documents, filters = []) {
  const parts = documents.map((document, index) => {
    const formatted = formatXmlDocument(expandEscapedWhitespace(decodeHtmlEntities(document)), filters);

    if (filters.length > 0 && !formatted) {
      return "";
    }

    if (documents.length === 1) {
      return formatted;
    }

    return `<!-- документ ${index + 1} -->\n${formatted}`;
  });

  if (filters.length > 0) {
    return parts.filter(Boolean).join("\n\n");
  }

  return parts.join("\n\n");
}

  /**
   * Собирает исходный XML из чистого текста или массива строк.
   * @param {string} raw
   * @returns {string}
   */
  function resolveXmlSource(raw) {
    const trimmed = raw.trim();

    if (!trimmed) {
      return "";
    }

    const items = parseArrayItems(trimmed);

    if (items) {
      return expandEscapedWhitespace(items.join(""));
    }

    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      const inner = trimmed.slice(1, -1).trim();

      if (inner.startsWith("<") || inner.startsWith("&lt;") || inner.startsWith("<?xml")) {
        return expandEscapedWhitespace(decodeHtmlEntities(inner));
      }
    }

    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      return expandEscapedWhitespace(unescapeString(trimmed.slice(1, -1)));
    }

    return expandEscapedWhitespace(decodeHtmlEntities(trimmed));
  }

  /**
   * @typedef {"open" | "close" | "empty" | "declare" | "comment" | "cdata" | "text"} XmlTokenType
   */

  /**
   * @typedef {Object} XmlToken
   * @property {XmlTokenType} type
   * @property {string} value
   */

  /**
   * Имя тега без префикса пространства имён не трогаем — берём как есть.
   * @param {string} tag
   * @returns {string}
   */
  function getTagName(tag) {
    const match = tag.match(/^<\/?\s*([^\s>/]+)/);

    return match?.[1] ?? "";
  }

  /**
   * Разбивает XML на теги, текст, комментарии и CDATA.
   * @param {string} xml
   * @returns {XmlToken[]}
   */
  function tokenizeXml(xml) {
    /** @type {XmlToken[]} */
    const tokens = [];
    const matches = xml.match(TOKEN_PATTERN) ?? [];

    matches.forEach((value) => {
      if (value.startsWith("<!--")) {
        tokens.push({ type: "comment", value });
        return;
      }

      if (value.startsWith("<![CDATA[")) {
        tokens.push({ type: "cdata", value });
        return;
      }

      if (value.startsWith("<?")) {
        tokens.push({ type: "declare", value });
        return;
      }

      if (value.startsWith("</")) {
        tokens.push({ type: "close", value });
        return;
      }

      if (value.startsWith("<")) {
        const isEmpty = /\/\s*>$/.test(value) || /^<!/.test(value);
        tokens.push({ type: isEmpty ? "empty" : "open", value });
        return;
      }

      tokens.push({ type: "text", value });
    });

    return tokens;
  }

  /**
   * Собирает читаемый XML с переносами и отступами по токенам.
   * @param {XmlToken[]} tokens
   * @returns {string}
   */
  function formatTokens(tokens) {
    /** @type {string[]} */
    const lines = [];
    let level = 0;
    let index = 0;

    while (index < tokens.length) {
      const token = tokens[index];
      const next = tokens[index + 1];
      const afterNext = tokens[index + 2];

      if (token.type === "text") {
        const text = token.value.trim();

        if (text) {
          lines.push(`${INDENT.repeat(level)}${text}`);
        }

        index += 1;
        continue;
      }

      if (token.type === "close") {
        level = Math.max(0, level - 1);
        lines.push(`${INDENT.repeat(level)}${token.value.trim()}`);
        index += 1;
        continue;
      }

      const openThenClose =
        token.type === "open" &&
        next?.type === "close" &&
        getTagName(token.value) === getTagName(next.value);

      if (openThenClose) {
        lines.push(`${INDENT.repeat(level)}${token.value}${next.value}`);
        index += 2;
        continue;
      }

      const openTextClose =
        token.type === "open" &&
        next?.type === "text" &&
        afterNext?.type === "close" &&
        getTagName(token.value) === getTagName(afterNext.value) &&
        !next.value.includes("<");

      if (openTextClose) {
        const text = next.value.trim();
        lines.push(`${INDENT.repeat(level)}${token.value}${text}${afterNext.value}`);
        index += 3;
        continue;
      }

      if (token.type === "open") {
        lines.push(`${INDENT.repeat(level)}${token.value.trim()}`);
        level += 1;
        index += 1;
        continue;
      }

      lines.push(`${INDENT.repeat(level)}${token.value.trim()}`);
      index += 1;
    }

    return lines.join("\n");
  }

  /**
   * Создаёт span для подсветки XML.
   * @param {string} className
   * @param {string} text
   * @returns {HTMLSpanElement}
   */
  function createHighlightSpan(className, text) {
    const span = document.createElement("span");
    span.className = className;
    span.textContent = text;
    return span;
  }

  /**
   * Подсвечивает имя тега или атрибута с префиксом пространства имён.
   * @param {DocumentFragment} fragment
   * @param {string} name
   * @param {string} nameClass
   * @param {string} prefixClass
   * @returns {void}
   */
  function appendHighlightedName(fragment, name, nameClass, prefixClass) {
    const colonIndex = name.indexOf(":");

    if (colonIndex === -1) {
      fragment.append(createHighlightSpan(nameClass, name));
      return;
    }

    fragment.append(createHighlightSpan(prefixClass, name.slice(0, colonIndex)));
    fragment.append(createHighlightSpan("xh-punct", ":"));
    fragment.append(createHighlightSpan(nameClass, name.slice(colonIndex + 1)));
  }

  /**
   * Подсвечивает тег вместе с атрибутами.
   * @param {DocumentFragment} fragment
   * @param {string} tag
   * @returns {void}
   */
  function appendHighlightedTag(fragment, tag) {
    let index = 0;

    if (tag.startsWith("</")) {
      fragment.append(createHighlightSpan("xh-punct", "</"));
      index = 2;
    } else if (tag.startsWith("<")) {
      fragment.append(createHighlightSpan("xh-punct", "<"));
      index = 1;
    }

    const nameMatch = tag.slice(index).match(/^([^\s>/]+)/);

    if (nameMatch) {
      appendHighlightedName(fragment, nameMatch[1], "xh-tag", "xh-ns");
      index += nameMatch[1].length;
    }

    while (index < tag.length) {
      const rest = tag.slice(index);

      if (/^\/?>/.test(rest)) {
        fragment.append(createHighlightSpan("xh-punct", rest));
        return;
      }

      const spaces = rest.match(/^\s+/);

      if (spaces) {
        fragment.append(document.createTextNode(spaces[0]));
        index += spaces[0].length;
        continue;
      }

      const attribute = rest.match(/^([^\s=/>]+)(\s*)(=)(\s*)(("[^"]*"|'[^']*'))?/);

      if (attribute) {
        appendHighlightedName(fragment, attribute[1], "xh-attr", "xh-ns");

        if (attribute[2]) {
          fragment.append(document.createTextNode(attribute[2]));
        }

        if (attribute[3]) {
          fragment.append(createHighlightSpan("xh-punct", attribute[3]));
        }

        if (attribute[4]) {
          fragment.append(document.createTextNode(attribute[4]));
        }

        if (attribute[5]) {
          fragment.append(createHighlightSpan("xh-value", attribute[5]));
        }

        index += attribute[0].length;
        continue;
      }

      fragment.append(document.createTextNode(tag.slice(index)));
      return;
    }
  }

  /**
   * Подсвечивает XML-декларацию или processing instruction.
   * @param {DocumentFragment} fragment
   * @param {string} value
   * @returns {void}
   */
  function appendHighlightedDeclaration(fragment, value) {
    const match = value.match(/^(<\?\s*)([^\s?]+)([\s\S]*?)(\?>)$/);

    if (!match) {
      fragment.append(createHighlightSpan("xh-decl", value));
      return;
    }

    fragment.append(createHighlightSpan("xh-punct", match[1]));
    fragment.append(createHighlightSpan("xh-tag", match[2]));
    appendHighlightedTag(fragment, ` ${match[3].trim()} `);
    fragment.append(createHighlightSpan("xh-punct", match[4]));
  }

  /**
   * Вставляет узел в текстовое смещение.
   * @param {HTMLElement} root
   * @param {number} offset
   * @param {Node} node
   * @returns {void}
   */
  function insertNodeAtOffset(root, offset, node) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    /** @type {Node | null} */
    let current = walker.nextNode();
    let position = 0;

    while (current) {
      const textNode = /** @type {Text} */ (current);
      const nodeEnd = position + textNode.length;

      if (offset <= nodeEnd) {
        const local = offset - position;

        if (local === 0) {
          textNode.parentNode?.insertBefore(node, textNode);
          return;
        }

        const rest = textNode.splitText(local);
        rest.parentNode?.insertBefore(node, rest);
        return;
      }

      position = nodeEnd;
      current = walker.nextNode();
    }

    root.append(node);
  }

  /**
   * Создаёт метку пропущенного фрагмента.
   * @param {string} expected
   * @returns {HTMLElement}
   */
  function createErrorCaret(expected) {
    const mark = document.createElement("mark");
    mark.className = "xh-error xh-error-caret";
    mark.textContent = expected || "▮";
    return mark;
  }

  /**
   * Оборачивает фрагмент текста в метку ошибки.
   * @param {HTMLElement} root
   * @param {number} start
   * @param {number} length
   * @param {string} [expected]
   * @returns {void}
   */
  function wrapTextRange(root, start, length, expected) {
    const total = root.textContent?.length ?? 0;
    const safeStart = Math.max(0, Math.min(start, total));

    if (length <= 0 || safeStart >= total) {
      insertNodeAtOffset(root, safeStart, createErrorCaret(expected ?? ""));
      return;
    }

    const end = Math.min(total, safeStart + length);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    /** @type {{ node: Text, from: number }[]} */
    const hits = [];
    let offset = 0;
    /** @type {Node | null} */
    let current = walker.nextNode();

    while (current) {
      const textNode = /** @type {Text} */ (current);
      const nodeEnd = offset + textNode.length;

      if (nodeEnd > safeStart && offset < end) {
        hits.push({ node: textNode, from: offset });
      }

      offset = nodeEnd;
      current = walker.nextNode();
    }

    hits.reverse().forEach((hit) => {
      const localStart = Math.max(0, safeStart - hit.from);
      const localEnd = Math.min(hit.node.length, end - hit.from);

      if (localStart >= localEnd) {
        return;
      }

      const errorNode = hit.node.splitText(localStart);
      errorNode.splitText(localEnd - localStart);
      const mark = document.createElement("mark");
      mark.className = "xh-error";
      mark.append(errorNode.cloneNode(true));
      errorNode.replaceWith(mark);
    });
  }

  /**
   * Собирает подсвеченный XML без вставки сырого HTML.
   * @param {string} xml
   * @param {{ index: number, length: number, expected?: string } | null} [errorRange]
   * @returns {DocumentFragment}
   */
  function highlightXml(xml, errorRange = null) {
    const holder = document.createElement("span");

    tokenizeXml(xml).forEach((token) => {
      if (token.type === "comment") {
        holder.append(createHighlightSpan("xh-comment", token.value));
        return;
      }

      if (token.type === "cdata") {
        holder.append(createHighlightSpan("xh-cdata", token.value));
        return;
      }

      if (token.type === "declare") {
        appendHighlightedDeclaration(holder, token.value);
        return;
      }

      if (token.type === "text") {
        holder.append(createHighlightSpan("xh-text", token.value));
        return;
      }

      appendHighlightedTag(holder, token.value);
    });

    if (errorRange && errorRange.index >= 0) {
      wrapTextRange(holder, errorRange.index, errorRange.length, errorRange.expected);
    }

    const fragment = document.createDocumentFragment();

    while (holder.firstChild) {
      fragment.append(holder.firstChild);
    }

    return fragment;
  }

/**
 * @typedef {Object} XmlNode
 * @property {"element" | XmlTokenType} type
 * @property {string} [name]
 * @property {XmlToken | null} [open]
 * @property {XmlToken | null} [close]
 * @property {XmlToken | null} [token]
 * @property {XmlNode[]} children
 */

/**
 * Разбирает список имён полей через запятую.
 * @param {string} filter
 * @returns {string[]}
 */
function parseFieldFilter(filter) {
  /** @type {string[]} */
  const names = [];

  filter.split(",").forEach((part) => {
    const name = part
      .trim()
      .replace(/^<\/?\s*/, "")
      .replace(/\s*\/?>$/, "")
      .trim()
      .toLowerCase();

    if (!name || names.includes(name)) {
      return;
    }

    names.push(name);
  });

  return names;
}

/**
 * Локальное имя тега без префикса пространства имён.
 * @param {string} name
 * @returns {string}
 */
function getLocalTagName(name) {
  const colonIndex = name.lastIndexOf(":");

  if (colonIndex === -1) {
    return name;
  }

  return name.slice(colonIndex + 1);
}

/**
 * Склеивает имя в строку из букв и цифр, без регистра и разделителей.
 * @param {string} value
 * @returns {string}
 */
function compactXmlName(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/**
 * Делит фрагмент фильтра на слова. Пробел, `_` и `-` — границы слов.
 * @param {string} filterName
 * @returns {string[]}
 */
function splitFilterWords(filterName) {
  return filterName
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 0);
}

/**
 * Проверяет, что имя тега содержит фрагмент фильтра.
 * Буквы ищутся как часть названия, несколько слов должны найтись все.
 * @param {string} tagName
 * @param {string[]} filters
 * @returns {boolean}
 */
function tagNameMatchesFilter(tagName, filters) {
  /** @type {string[]} */
  const names = [compactXmlName(tagName), compactXmlName(getLocalTagName(tagName))];

  return filters.some((filterName) => {
    const words = splitFilterWords(filterName);

    if (words.length === 0) {
      return false;
    }

    return words.every((word) => names.some((name) => name.includes(word)));
  });
}

/**
 * Собирает дерево из токенов XML.
 * @param {XmlToken[]} tokens
 * @returns {XmlNode[]}
 */
function buildXmlForest(tokens) {
  /** @type {XmlNode[]} */
  const roots = [];
  /** @type {XmlNode[]} */
  const stack = [{ type: "element", name: "", open: null, close: null, token: null, children: roots }];

  tokens.forEach((token) => {
    const parent = stack[stack.length - 1];

    if (!parent) {
      return;
    }

    if (token.type === "open") {
      /** @type {XmlNode} */
      const node = {
        type: "element",
        name: getTagName(token.value),
        open: token,
        close: null,
        token: null,
        children: [],
      };
      parent.children.push(node);
      stack.push(node);
      return;
    }

    if (token.type === "close") {
      if (stack.length === 1) {
        return;
      }

      const node = stack.pop();

      if (node) {
        node.close = token;
      }

      return;
    }

    if (token.type === "empty") {
      parent.children.push({
        type: "element",
        name: getTagName(token.value),
        open: token,
        close: null,
        token: null,
        children: [],
      });
      return;
    }

    parent.children.push({
      type: token.type,
      name: "",
      open: null,
      close: null,
      token,
      children: [],
    });
  });

  return roots;
}

/**
 * Оставляет указанные поля и родительские теги вокруг них.
 * Совпавшее поле забирается целиком, вместе с вложенным содержимым.
 * @param {XmlNode[]} nodes
 * @param {string[]} filters
 * @returns {XmlNode[]}
 */
function pruneXmlNodes(nodes, filters) {
  /** @type {XmlNode[]} */
  const result = [];

  nodes.forEach((node) => {
    if (node.type !== "element") {
      return;
    }

    if (tagNameMatchesFilter(node.name ?? "", filters)) {
      result.push(node);
      return;
    }

    const children = pruneXmlNodes(node.children, filters);

    if (children.length === 0) {
      return;
    }

    result.push({
      type: "element",
      name: node.name,
      open: node.open,
      close: node.close,
      token: null,
      children,
    });
  });

  return result;
}

/**
 * Разворачивает узлы обратно в токены.
 * @param {XmlNode[]} nodes
 * @param {XmlToken[]} tokens
 * @returns {void}
 */
function flattenXmlNodes(nodes, tokens) {
  nodes.forEach((node) => {
    if (node.type !== "element") {
      if (node.token) {
        tokens.push(node.token);
      }

      return;
    }

    if (node.open) {
      tokens.push(node.open);
    }

    flattenXmlNodes(node.children, tokens);

    if (node.close) {
      tokens.push(node.close);
    }
  });
}

/**
 * Убирает из токенов поля, которых нет в фильтре.
 * @param {XmlToken[]} tokens
 * @param {string[]} filters
 * @returns {XmlToken[]}
 */
function filterXmlTokens(tokens, filters) {
  const forest = buildXmlForest(tokens);
  const filtered = pruneXmlNodes(forest, filters);

  if (filtered.length === 0) {
    return [];
  }

  /** @type {XmlToken[]} */
  const result = [];

  forest.forEach((node) => {
    if (node.type === "declare" && node.token) {
      result.push(node.token);
    }
  });

  flattenXmlNodes(filtered, result);
  return result;
}

/**
 * Форматирует XML переносами и отступами.
 * @param {string} xml
 * @param {string[]} [filters]
 * @returns {string}
 */
function formatXmlDocument(xml, filters = []) {
  const source = xml.replace(/^\uFEFF/, "").trim();

  if (!source) {
    return "";
  }

  const tokens = tokenizeXml(source);
  const visible = filters.length > 0 ? filterXmlTokens(tokens, filters) : tokens;

  if (visible.length === 0) {
    return "";
  }

  return formatTokens(visible);
}

/**
 * Форматирует вход: чистый XML, массив строк или лог с несколькими документами.
 * @param {string} raw
 * @param {string} [filter]
 * @returns {string}
 */
function formatXmlInput(raw, filter = "") {
  const trimmed = raw.trim();
  const filters = parseFieldFilter(filter);

  if (!trimmed) {
    return "";
  }

  try {
    const parsed = JSON.parse(trimmed);

    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      const joined = parsed.join("");
      const nestedDocuments = extractXmlDocuments(joined);

      if (nestedDocuments.length > 0) {
        return formatDocuments(nestedDocuments, filters);
      }

      return formatXmlDocument(expandEscapedWhitespace(joined), filters);
    }

    if (typeof parsed === "string") {
      return formatXmlInput(parsed, filter);
    }
  } catch {
    // Не JSON — ищем XML в тексте лога.
  }

  const documents = extractXmlDocuments(trimmed);

  if (documents.length > 0) {
    return formatDocuments(documents, filters);
  }

  const source = resolveXmlSource(trimmed);

  if (!source.trim()) {
    return "";
  }

  return formatXmlDocument(source, filters);
}

  /** @type {import("./types.js").HelperDefinition} */
  const xmlHelper = {
    id: "xml",
    title: "XML форматтер",
    description:
      "Вставьте XML слева — справа появится читаемый документ с переносами и отступами. В фильтре достаточно части имени: буквы и слова ищутся внутри названия. Несколько слов через пробел должны найтись все, варианты через запятую — любой из них. Подходят одна строка, массив строк и логи вида [xml] for request [xml].",
    mode: "formatter",
    resultsTitle: "Отформатированный XML",
    fields: [
      {
        name: "filter",
        type: "text",
        label: "Фильтр полей",
        defaultValue: "",
        placeholder: "amo, pay stat",
      },
      {
        name: "source",
        type: "textarea",
        label: "Исходный XML",
        defaultValue: "",
        rows: 22,
        selectAllOnFocus: true,
        placeholder: "<root><item>значение</item></root>\nили\n[\"<root><item>значение</item></root>\"]",
      },
    ],
    resultFields: [{ key: "formatted", label: "XML" }],
    generate: (values) => {
      const source = values.source ?? "";
      const filter = values.filter ?? "";
      const filters = parseFieldFilter(filter);
      let formatted = formatXmlInput(source, filter);
      const error = validateXmlInput(source);

      if (!formatted && source.trim() && filters.length === 0) {
        formatted = source.trim();
      }

      return {
        formatted,
        filterEmpty: filters.length > 0 && Boolean(source.trim()) && !formatted && !error ? "1" : "",
        error: error?.message ?? "",
        errorIndex: error ? String(error.index) : "",
        errorLength: error ? String(error.length) : "",
        errorLine: error ? String(error.line) : "",
        errorColumn: error ? String(error.column) : "",
        errorExpected: error?.expected ?? "",
      };
    },
  };

  Helpers.formatXmlInput = formatXmlInput;
  Helpers.highlightXml = highlightXml;
  Helpers.validateXmlInput = validateXmlInput;
  Helpers.xmlHelper = xmlHelper;
})(globalThis.Helpers = globalThis.Helpers || {});
