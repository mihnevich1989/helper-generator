(function (Helpers) {
  const getRandomInt = Helpers.getRandomInt;
  const padNumber = Helpers.padNumber;
  const generateIdentificationNumber = Helpers.generateIdentificationNumber;

  const DOCUMENT_SERIES = "BY";
  const DOCUMENT_NUMBER_LENGTH = 7;
  const DOCUMENT_NUMBER_MAX = 9999999;

  /**
   * @typedef {Object} IdCardData
   * @property {string} identificationNumber
   * @property {string} composition
   * @property {string} documentNumber
   */

  /**
   * Серия и номер ID-карты: BY и 7 цифр.
   * @returns {string}
   */
  function generateIdCardDocumentNumber() {
    const serial = padNumber(getRandomInt(0, DOCUMENT_NUMBER_MAX), DOCUMENT_NUMBER_LENGTH);

    return `${DOCUMENT_SERIES}${serial}`;
  }

  /**
   * Генерирует идентификационный номер и номер документа ID-карты.
   * @returns {IdCardData}
   */
  function generateIdCard() {
    if (typeof generateIdentificationNumber !== "function") {
      throw new Error("Сначала подключите генератор идентификационного номера.");
    }

    const identification = generateIdentificationNumber();

    return {
      identificationNumber: identification.identificationNumber,
      composition: identification.composition,
      documentNumber: generateIdCardDocumentNumber(),
    };
  }

  /** @type {import("./types.js").HelperDefinition} */
  const idCardHelper = {
    id: "idcard",
    title: "ID-карта РБ",
    description:
      "Идентификационный номер по постановлению МВД № 345: 7 цифр из диапазона 7000000–7999999, буква A, трёхзначный номер последовательности, сигнатура PB и контрольная цифра. Контрольная цифра считается по модулю 10 с весами 7-3-1, буквы A–Z имеют значения 10–35. Серия и номер документа — BY и 7 цифр.",
    fields: [],
    resultFields: [
      { key: "identificationNumber", label: "Идентификационный номер" },
      { key: "composition", label: "Состав номера" },
      { key: "documentNumber", label: "Серия и номер" },
    ],
    generate: generateIdCard,
  };

  Helpers.generateIdCardDocumentNumber = generateIdCardDocumentNumber;
  Helpers.generateIdCard = generateIdCard;
  Helpers.idCardHelper = idCardHelper;
})(globalThis.Helpers = globalThis.Helpers || {});
