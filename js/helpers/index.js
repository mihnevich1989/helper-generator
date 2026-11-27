(function (Helpers) {
  /**
   * Реестр хелперов. Новый генератор подключается сюда.
   * @type {readonly import("./types.js").HelperDefinition[]}
   */
  const helpers = Object.freeze([
    Helpers.passportHelper,
    Helpers.idCardHelper,
    Helpers.phoneHelper,
    Helpers.unpHelper,
    Helpers.ibanHelper,
    Helpers.userHelper,
    Helpers.xmlHelper,
    Helpers.loremHelper,
    Helpers.compareHelper,
    Helpers.userAgentHelper,
  ].filter(Boolean));

  /**
   * Возвращает хелпер по идентификатору.
   * @param {string} id
   * @returns {import("./types.js").HelperDefinition | undefined}
   */
  function getHelperById(id) {
    if (id === "randomuser") {
      return helpers.find((helper) => helper.id === "user");
    }

    return helpers.find((helper) => helper.id === id);
  }

  Helpers.helpers = helpers;
  Helpers.getHelperById = getHelperById;
})(globalThis.Helpers = globalThis.Helpers || {});
