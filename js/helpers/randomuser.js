(function (Helpers) {
  const API_URL = "https://randomuser.me/api/";

  /**
   * @typedef {Object} RandomUserResponse
   * @property {Record<string, unknown>[]} [results]
   * @property {Record<string, unknown>} [info]
   * @property {string} [error]
   */

  const NATIONALITIES = Object.freeze([
    { value: "us", label: "США" },
    { value: "gb", label: "Великобритания" },
    { value: "de", label: "Германия" },
    { value: "fr", label: "Франция" },
    { value: "nl", label: "Нидерланды" },
    { value: "dk", label: "Дания" },
    { value: "no", label: "Норвегия" },
    { value: "fi", label: "Финляндия" },
    { value: "es", label: "Испания" },
    { value: "ie", label: "Ирландия" },
    { value: "ch", label: "Швейцария" },
    { value: "au", label: "Австралия" },
    { value: "nz", label: "Новая Зеландия" },
    { value: "ca", label: "Канада" },
    { value: "br", label: "Бразилия" },
    { value: "mx", label: "Мексика" },
    { value: "tr", label: "Турция" },
    { value: "ua", label: "Украина" },
    { value: "in", label: "Индия" },
    { value: "ir", label: "Иран" },
    { value: "rs", label: "Сербия" },
  ]);

  /** @type {readonly import("./types.js").HelperResultField[]} */
  const RESULT_FIELDS = Object.freeze([
    { key: "picture.large", label: "picture.large", kind: "image" },
    { key: "picture.medium", label: "picture.medium" },
    { key: "picture.thumbnail", label: "picture.thumbnail" },
    { key: "gender", label: "gender" },
    { key: "name.title", label: "name.title" },
    { key: "name.first", label: "name.first" },
    { key: "name.last", label: "name.last" },
    { key: "location.street.number", label: "location.street.number" },
    { key: "location.street.name", label: "location.street.name" },
    { key: "location.city", label: "location.city" },
    { key: "location.state", label: "location.state" },
    { key: "location.country", label: "location.country" },
    { key: "location.postcode", label: "location.postcode" },
    { key: "location.coordinates.latitude", label: "location.coordinates.latitude" },
    { key: "location.coordinates.longitude", label: "location.coordinates.longitude" },
    { key: "location.timezone.offset", label: "location.timezone.offset" },
    { key: "location.timezone.description", label: "location.timezone.description" },
    { key: "email", label: "email" },
    { key: "login.uuid", label: "login.uuid" },
    { key: "login.username", label: "login.username" },
    { key: "login.password", label: "login.password" },
    { key: "login.salt", label: "login.salt" },
    { key: "login.md5", label: "login.md5" },
    { key: "login.sha1", label: "login.sha1" },
    { key: "login.sha256", label: "login.sha256" },
    { key: "dob.date", label: "dob.date" },
    { key: "dob.age", label: "dob.age" },
    { key: "registered.date", label: "registered.date" },
    { key: "registered.age", label: "registered.age" },
    { key: "phone", label: "phone" },
    { key: "cell", label: "cell" },
    { key: "id.name", label: "id.name" },
    { key: "id.value", label: "id.value" },
    { key: "nat", label: "nat" },
    { key: "info.seed", label: "info.seed" },
    { key: "info.results", label: "info.results" },
    { key: "info.page", label: "info.page" },
    { key: "info.version", label: "info.version" },
    { key: "json", label: "JSON ответа" },
  ]);

  /**
   * Разворачивает вложенный объект ответа API в плоские ключи.
   * @param {unknown} value
   * @param {string} prefix
   * @param {Record<string, string>} target
   * @returns {void}
   */
  function flattenValue(value, prefix, target) {
    if (value === undefined || value === null) {
      return;
    }

    if (typeof value === "object" && !Array.isArray(value)) {
      Object.entries(value).forEach(([key, nested]) => {
        const path = prefix ? `${prefix}.${key}` : key;
        flattenValue(nested, path, target);
      });
      return;
    }

    target[prefix] = String(value);
  }

  /**
   * Запрашивает случайного пользователя из randomuser.me.
   * @param {Record<string, string>} [options]
   * @returns {Promise<Record<string, string>>}
   */
  async function generateRandomUser(options = {}) {
    const params = new URLSearchParams();

    if (options.gender === "male" || options.gender === "female") {
      params.set("gender", options.gender);
    }

    if (options.nat && options.nat !== "any") {
      params.set("nat", options.nat);
    }

    const response = await fetch(`${API_URL}?${params.toString()}`);

    if (!response.ok) {
      throw new Error("Не удалось получить данные с randomuser.me. Проверьте сеть и повторите.");
    }

    /** @type {RandomUserResponse} */
    const payload = await response.json();

    if (payload.error) {
      throw new Error(payload.error);
    }

    const person = payload.results?.[0];

    if (!person) {
      throw new Error("API не вернул пользователя. Повторите генерацию.");
    }

    /** @type {Record<string, string>} */
    const flattened = {};
    flattenValue(person, "", flattened);
    flattenValue(payload.info ?? {}, "info", flattened);
    flattened.json = JSON.stringify(payload, null, 2);

    return flattened;
  }

  /** @type {import("./types.js").HelperDefinition} */
  const randomUserHelper = {
    id: "randomuser",
    title: "Randomuser",
    hideHistory: true,
    description:
      "Полный ответ randomuser.me: все поля профиля, логина, адреса, документа, фото и info. JSON — как пришёл от API.",
    fields: [
      {
        name: "gender",
        type: "select",
        label: "Пол",
        defaultValue: "any",
        options: [
          { value: "any", label: "Любой" },
          { value: "male", label: "Мужской" },
          { value: "female", label: "Женский" },
        ],
      },
      {
        name: "nat",
        type: "select",
        label: "Национальность",
        defaultValue: "any",
        options: [{ value: "any", label: "Любая" }, ...NATIONALITIES],
      },
    ],
    resultFields: RESULT_FIELDS,
    generate: generateRandomUser,
  };

  Helpers.generateRandomUser = generateRandomUser;
  Helpers.randomUserResultFields = RESULT_FIELDS;
  Helpers.randomUserHelper = randomUserHelper;
})(globalThis.Helpers = globalThis.Helpers || {});
