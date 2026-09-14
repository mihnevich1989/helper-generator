(function (Helpers) {
  const API_URL = "https://randomuser.me/api/";

  /**
   * @typedef {Object} RandomUserResponse
   * @property {Record<string, unknown>[]} [results]
   * @property {Record<string, unknown>} [info]
   * @property {string} [error]
   */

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

    if (!payload.results?.[0]) {
      throw new Error("API не вернул пользователя. Повторите генерацию.");
    }

    return {
      json: JSON.stringify(payload, null, 2),
    };
  }

  Helpers.generateRandomUser = generateRandomUser;
})(globalThis.Helpers = globalThis.Helpers || {});
