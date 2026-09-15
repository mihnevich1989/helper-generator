(function (Helpers) {
  /**
   * @typedef {Object} FakerLocaleBundle
   * @property {new (options: { locale: unknown[] }) => FakerInstance} Faker
   * @property {unknown} en
   * @property {unknown} en_AU
   * @property {unknown} en_CA
   * @property {unknown} en_GB
   * @property {unknown} en_IE
   * @property {unknown} en_IN
   * @property {unknown} en_US
   * @property {unknown} da
   * @property {unknown} de
   * @property {unknown} de_CH
   * @property {unknown} es
   * @property {unknown} es_MX
   * @property {unknown} fa
   * @property {unknown} fi
   * @property {unknown} fr
   * @property {unknown} fr_CH
   * @property {unknown} nb_NO
   * @property {unknown} nl
   * @property {unknown} pt_BR
   * @property {unknown} sr_RS_latin
   * @property {unknown} tr
   * @property {unknown} uk
   */

  /**
   * @typedef {Object} FakerInstance
   * @property {{ arrayElement: <T>(items: readonly T[]) => T }} helpers
   * @property {{ prefix: (sex?: "male" | "female") => string, firstName: (sex?: "male" | "female") => string, lastName: (sex?: "male" | "female") => string }} person
   * @property {{ birthdate: (options: { min: number, max: number, mode: "age" }) => Date, past: (options?: { years?: number }) => Date }} date
   * @property {{ street: () => string, city: () => string, zipCode: () => string, state: () => string, latitude: () => number, longitude: () => number }} location
   * @property {{ email: (options: { firstName: string, lastName: string }) => string, username: (options?: { firstName?: string, lastName?: string }) => string, password: () => string, ipv4: () => string, ipv6: () => string, mac: () => string }} internet
   * @property {{ number: (options?: { style?: "national" | "international" }) => string }} phone
   * @property {{ uuid: () => string, hexadecimal: (options: { length: number, casing: "lower" | "upper" | "mixed", prefix: string }) => string, alphanumeric: (options: { length: number, casing?: "lower" | "upper" | "mixed" }) => string, numeric: (length: number) => string, alpha: (options: { length: number, casing: "upper" }) => string }} string
   * @property {{ int: (options: { min: number, max: number }) => number }} number
   * @property {{ creditCardNumber: (issuer?: string) => string, creditCardCVV: () => string, creditCardIssuer: () => string, pin: (length?: number) => string, iban: (options?: { countryCode?: string }) => string, bic: () => string, accountNumber: () => string, routingNumber: () => string }} finance
   */

  /**
   * @typedef {Object} FakerCountryConfig
   * @property {string} countryName
   * @property {(bundle: FakerLocaleBundle) => unknown[]} locales
   * @property {string} idName
   * @property {(faker: FakerInstance, birthDate: Date) => string | null} [buildId]
   */

  /**
   * @typedef {Object} TimezoneInfo
   * @property {string} offset
   * @property {string} description
   */

  /** @type {readonly TimezoneInfo[]} */
  const TIMEZONES = Object.freeze([
    { offset: "-12:00", description: "Eniwetok, Kwajalein" },
    { offset: "-11:00", description: "Midway Island, Samoa" },
    { offset: "-10:00", description: "Hawaii" },
    { offset: "-9:00", description: "Alaska" },
    { offset: "-8:00", description: "Pacific Time (US & Canada)" },
    { offset: "-7:00", description: "Mountain Time (US & Canada)" },
    { offset: "-6:00", description: "Central Time (US & Canada), Mexico City" },
    { offset: "-5:00", description: "Eastern Time (US & Canada), Bogota, Lima" },
    { offset: "-4:00", description: "Atlantic Time (Canada), Caracas, La Paz" },
    { offset: "-3:30", description: "Newfoundland" },
    { offset: "-3:00", description: "Brazil, Buenos Aires, Georgetown" },
    { offset: "-2:00", description: "Mid-Atlantic" },
    { offset: "-1:00", description: "Azores, Cape Verde Islands" },
    { offset: "+0:00", description: "Western Europe Time, London, Lisbon, Casablanca" },
    { offset: "+1:00", description: "Brussels, Copenhagen, Madrid, Paris" },
    { offset: "+2:00", description: "Kaliningrad, South Africa" },
    { offset: "+3:00", description: "Baghdad, Riyadh, Moscow, St. Petersburg" },
    { offset: "+3:30", description: "Tehran" },
    { offset: "+4:00", description: "Abu Dhabi, Muscat, Baku, Tbilisi" },
    { offset: "+4:30", description: "Kabul" },
    { offset: "+5:00", description: "Ekaterinburg, Islamabad, Karachi, Tashkent" },
    { offset: "+5:30", description: "Bombay, Calcutta, Madras, New Delhi" },
    { offset: "+5:45", description: "Kathmandu" },
    { offset: "+6:00", description: "Almaty, Dhaka, Colombo" },
    { offset: "+7:00", description: "Bangkok, Hanoi, Jakarta" },
    { offset: "+8:00", description: "Beijing, Perth, Singapore, Hong Kong" },
    { offset: "+9:00", description: "Tokyo, Seoul, Osaka, Sapporo, Yakutsk" },
    { offset: "+9:30", description: "Adelaide, Darwin" },
    { offset: "+10:00", description: "Eastern Australia, Guam, Vladivostok" },
    { offset: "+11:00", description: "Magadan, Solomon Islands, New Caledonia" },
    { offset: "+12:00", description: "Auckland, Wellington, Fiji, Kamchatka" },
  ]);

  /** @type {Record<string, FakerCountryConfig>} */
  const COUNTRIES = Object.freeze({
    us: {
      countryName: "United States",
      locales: (bundle) => [bundle.en_US, bundle.en],
      idName: "SSN",
      buildId: (faker) => {
        const area = String(faker.number.int({ min: 1, max: 899 })).padStart(3, "0");
        const group = String(faker.number.int({ min: 1, max: 99 })).padStart(2, "0");
        const serial = String(faker.number.int({ min: 1, max: 9999 })).padStart(4, "0");

        return `${area === "666" ? "665" : area}-${group}-${serial}`;
      },
    },
    gb: {
      countryName: "United Kingdom",
      locales: (bundle) => [bundle.en_GB, bundle.en],
      idName: "NINO",
      buildId: (faker) =>
        `${faker.string.alpha({ length: 2, casing: "upper" })} ${faker.string.numeric(2)} ${faker.string.numeric(2)} ${faker.string.numeric(2)} ${faker.string.alpha({ length: 1, casing: "upper" })}`,
    },
    de: {
      countryName: "Germany",
      locales: (bundle) => [bundle.de, bundle.en],
      idName: "",
    },
    fr: {
      countryName: "France",
      locales: (bundle) => [bundle.fr, bundle.en],
      idName: "INSEE",
      buildId: (faker) =>
        `${faker.helpers.arrayElement(["1", "2"])}${faker.string.numeric(12)}`,
    },
    nl: {
      countryName: "Netherlands",
      locales: (bundle) => [bundle.nl, bundle.en],
      idName: "BSN",
      buildId: (faker) => faker.string.numeric(9),
    },
    dk: {
      countryName: "Denmark",
      locales: (bundle) => [bundle.da, bundle.en],
      idName: "CPR",
      buildId: (faker, birthDate) => {
        const day = String(birthDate.getDate()).padStart(2, "0");
        const month = String(birthDate.getMonth() + 1).padStart(2, "0");
        const year = String(birthDate.getFullYear()).slice(-2);

        return `${day}${month}${year}-${faker.string.numeric(4)}`;
      },
    },
    no: {
      countryName: "Norway",
      locales: (bundle) => [bundle.nb_NO, bundle.en],
      idName: "FN",
      buildId: (faker) => faker.string.numeric(11),
    },
    fi: {
      countryName: "Finland",
      locales: (bundle) => [bundle.fi, bundle.en],
      idName: "HETU",
      buildId: (faker, birthDate) => {
        const day = String(birthDate.getDate()).padStart(2, "0");
        const month = String(birthDate.getMonth() + 1).padStart(2, "0");
        const year = String(birthDate.getFullYear()).slice(-2);
        const century = birthDate.getFullYear() >= 2000 ? "A" : "-";

        return `${day}${month}${year}${century}${faker.string.numeric(3)}${faker.string.alpha({ length: 1, casing: "upper" })}`;
      },
    },
    es: {
      countryName: "Spain",
      locales: (bundle) => [bundle.es, bundle.en],
      idName: "DNI",
      buildId: (faker) => `${faker.string.numeric(8)}${faker.string.alpha({ length: 1, casing: "upper" })}`,
    },
    ie: {
      countryName: "Ireland",
      locales: (bundle) => [bundle.en_IE, bundle.en],
      idName: "PPS",
      buildId: (faker) => `${faker.string.numeric(7)}${faker.string.alpha({ length: 1, casing: "upper" })}`,
    },
    ch: {
      countryName: "Switzerland",
      locales: (bundle) => [bundle.de_CH, bundle.fr_CH, bundle.de, bundle.fr, bundle.en],
      idName: "AVS",
      buildId: (faker) =>
        `756.${faker.string.numeric(4)}.${faker.string.numeric(4)}.${faker.string.numeric(2)}`,
    },
    au: {
      countryName: "Australia",
      locales: (bundle) => [bundle.en_AU, bundle.en],
      idName: "TFN",
      buildId: (faker) => faker.string.numeric(9),
    },
    nz: {
      countryName: "New Zealand",
      locales: (bundle) => [bundle.en_AU, bundle.en_GB, bundle.en],
      idName: "",
    },
    ca: {
      countryName: "Canada",
      locales: (bundle) => [bundle.en_CA, bundle.en],
      idName: "",
    },
    br: {
      countryName: "Brazil",
      locales: (bundle) => [bundle.pt_BR, bundle.en],
      idName: "",
    },
    mx: {
      countryName: "Mexico",
      locales: (bundle) => [bundle.es_MX, bundle.es, bundle.en],
      idName: "NSS",
      buildId: (faker) => faker.string.numeric(11),
    },
    tr: {
      countryName: "Turkey",
      locales: (bundle) => [bundle.tr, bundle.en],
      idName: "",
    },
    ua: {
      countryName: "Ukraine",
      locales: (bundle) => [bundle.uk, bundle.en],
      idName: "",
    },
    in: {
      countryName: "India",
      locales: (bundle) => [bundle.en_IN, bundle.en],
      idName: "UIDAI",
      buildId: (faker) => faker.string.numeric(12),
    },
    ir: {
      countryName: "Iran",
      locales: (bundle) => [bundle.fa, bundle.en],
      idName: "",
    },
    rs: {
      countryName: "Serbia",
      locales: (bundle) => [bundle.sr_RS_latin, bundle.en],
      idName: "SID",
      buildId: (faker) => faker.string.numeric(13),
    },
  });

  /**
   * @returns {FakerLocaleBundle}
   */
  function getFakerBundle() {
    const bundle = /** @type {FakerLocaleBundle | undefined} */ (globalThis.FakerBundle);

    if (!bundle?.Faker) {
      throw new Error("Сначала подключите локальный Faker из js/vendor/faker.js.");
    }

    return bundle;
  }

  /**
   * @param {string | undefined} requestedId
   * @returns {{ id: string } & FakerCountryConfig}
   */
  function resolveCountry(requestedId) {
    if (requestedId && requestedId !== "any" && COUNTRIES[requestedId]) {
      return { id: requestedId, ...COUNTRIES[requestedId] };
    }

    const ids = Object.keys(COUNTRIES);
    const id = ids[Math.floor(Math.random() * ids.length)];

    return { id, ...COUNTRIES[id] };
  }

  /**
   * @param {Date} date
   * @returns {number}
   */
  function yearsSince(date) {
    const now = new Date();
    let age = now.getFullYear() - date.getFullYear();
    const monthDelta = now.getMonth() - date.getMonth();

    if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < date.getDate())) {
      age -= 1;
    }

    return age;
  }

  /**
   * @param {FakerInstance} faker
   * @returns {string}
   */
  function safeState(faker) {
    try {
      return faker.location.state();
    } catch (error) {
      return "";
    }
  }

  /**
   * @param {unknown} value
   * @returns {string}
   */
  function toBase64Url(value) {
    const json = JSON.stringify(value);
    const utf8 = unescape(encodeURIComponent(json));

    return btoa(utf8).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_");
  }

  /**
   * Собирает фейковый JWT без криптографической подписи.
   * @param {FakerInstance} faker
   * @param {{ sub: string, email: string }} claims
   * @returns {string}
   */
  function buildFakeToken(faker, claims) {
    const issuedAt = Math.floor(Date.now() / 1000);
    const header = { alg: "HS256", typ: "JWT" };
    const body = {
      sub: claims.sub,
      email: claims.email,
      iat: issuedAt,
      exp: issuedAt + 3600,
    };
    const signature = faker.string.alphanumeric({ length: 43 });

    return `${toBase64Url(header)}.${toBase64Url(body)}.${signature}`;
  }

  /**
   * @param {FakerInstance} faker
   * @returns {string}
   */
  function buildFakePrivateKey(faker) {
    const lines = [];

    for (let index = 0; index < 6; index += 1) {
      lines.push(faker.string.alphanumeric({ length: 64 }));
    }

    return `-----BEGIN PRIVATE KEY-----\n${lines.join("\n")}\n-----END PRIVATE KEY-----`;
  }

  /**
   * @param {FakerInstance} faker
   * @returns {string}
   */
  function buildVin(faker) {
    return faker.string.alphanumeric({ length: 17, casing: "upper" }).replaceAll(/[IOQ]/g, "A");
  }

  /**
   * @param {FakerInstance} faker
   * @param {string} [countryCode]
   * @returns {string}
   */
  function buildIban(faker, countryCode) {
    if (countryCode) {
      try {
        return faker.finance.iban({ countryCode });
      } catch (error) {
        return faker.finance.iban();
      }
    }

    return faker.finance.iban();
  }

  /**
   * @param {FakerInstance} faker
   * @param {{ email: string, uuid: string, countryCode: string }} context
   * @returns {Record<string, unknown>}
   */
  function buildSensitiveData(faker, context) {
    const issuer = faker.finance.creditCardIssuer();
    const expMonth = String(faker.number.int({ min: 1, max: 12 })).padStart(2, "0");
    const expYear = String(new Date().getFullYear() + faker.number.int({ min: 1, max: 5 })).slice(-2);

    return {
      payment: {
        cardBrand: issuer,
        cardNumber: faker.finance.creditCardNumber(issuer),
        cardExpiration: `${expMonth}/${expYear}`,
        cvv: faker.finance.creditCardCVV(),
        pin: faker.finance.pin(4),
      },
      bank: {
        iban: buildIban(faker, context.countryCode),
        bic: faker.finance.bic(),
        accountNumber: faker.finance.accountNumber(),
        routingNumber: faker.finance.routingNumber(),
      },
      documents: {
        passport: faker.string.alphanumeric({ length: 9, casing: "upper" }),
        driverLicense: `${faker.string.alpha({ length: 1, casing: "upper" })}${faker.string.numeric(12)}`,
      },
      credentials: {
        refreshToken: buildFakeToken(faker, { sub: context.uuid, email: context.email }),
        apiKey: `sk_live_${faker.string.alphanumeric({ length: 32 })}`,
        sessionId: faker.string.hexadecimal({ length: 40, casing: "lower", prefix: "" }),
        totpSecret: faker.string.alphanumeric({ length: 16, casing: "upper" }),
        recoveryCodes: [
          faker.string.alphanumeric({ length: 8, casing: "lower" }),
          faker.string.alphanumeric({ length: 8, casing: "lower" }),
          faker.string.alphanumeric({ length: 8, casing: "lower" }),
        ],
        privateKey: buildFakePrivateKey(faker),
      },
      network: {
        ip: faker.internet.ipv4(),
        ipv6: faker.internet.ipv6(),
        mac: faker.internet.mac(),
        userAgent: faker.helpers.arrayElement([
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
          "Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0",
        ]),
      },
      health: {
        insuranceNumber: faker.string.numeric(10),
        bloodType: faker.helpers.arrayElement(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
        diagnosis: faker.helpers.arrayElement([
          "Hypertension",
          "Type 2 diabetes",
          "Asthma",
          "Migraine",
        ]),
      },
      vehicle: {
        plate: `${faker.string.alpha({ length: 3, casing: "upper" })}-${faker.string.numeric(4)}`,
        vin: buildVin(faker),
      },
      crypto: {
        wallet: `0x${faker.string.hexadecimal({ length: 40, casing: "lower", prefix: "" })}`,
      },
      personal: {
        maidenName: faker.person.lastName(),
        emergencyContact: {
          name: `${faker.person.firstName()} ${faker.person.lastName()}`,
          phone: faker.phone.number({ style: "international" }),
          relationship: faker.helpers.arrayElement(["spouse", "parent", "sibling"]),
        },
      },
    };
  }

  /**
   * Собирает JSON в формате randomuser.me v1.4.
   * @param {Record<string, string>} [options]
   * @returns {Record<string, string>}
   */
  function generateRandomUser(options = {}) {
    const bundle = getFakerBundle();
    const country = resolveCountry(options.nat);
    const faker = new bundle.Faker({ locale: country.locales(bundle) });
    const gender =
      options.gender === "male" || options.gender === "female"
        ? options.gender
        : /** @type {"male" | "female"} */ (faker.helpers.arrayElement(["male", "female"]));
    const firstName = faker.person.firstName(gender);
    const lastName = faker.person.lastName(gender);
    const birthDate = faker.date.birthdate({ min: 18, max: 65, mode: "age" });
    const registeredDate = faker.date.past({ years: 15 });
    const timezone = faker.helpers.arrayElement(TIMEZONES);
    const email = faker.internet.email({ firstName, lastName }).toLowerCase();
    const uuid = faker.string.uuid();
    const token = buildFakeToken(faker, { sub: uuid, email });
    const technicalFaker = new bundle.Faker({ locale: [bundle.en] });

    const payload = {
      results: [
        {
          gender,
          name: {
            title: faker.person.prefix(gender),
            first: firstName,
            last: lastName,
          },
          location: {
            street: {
              number: faker.number.int({ min: 1, max: 9999 }),
              name: faker.location.street(),
            },
            city: faker.location.city(),
            state: safeState(faker),
            country: country.countryName,
            postcode: faker.location.zipCode(),
            coordinates: {
              latitude: faker.location.latitude().toFixed(4),
              longitude: faker.location.longitude().toFixed(4),
            },
            timezone,
          },
          email,
          login: {
            uuid,
            username: faker.internet.username({ firstName, lastName }),
            password: faker.internet.password(),
            salt: faker.string.alphanumeric({ length: 8 }),
            md5: faker.string.hexadecimal({ length: 32, casing: "lower", prefix: "" }),
            sha1: faker.string.hexadecimal({ length: 40, casing: "lower", prefix: "" }),
            sha256: faker.string.hexadecimal({ length: 64, casing: "lower", prefix: "" }),
          },
          token,
          dob: {
            date: birthDate.toISOString(),
            age: yearsSince(birthDate),
          },
          registered: {
            date: registeredDate.toISOString(),
            age: yearsSince(registeredDate),
          },
          phone: faker.phone.number({ style: "national" }),
          cell: faker.phone.number({ style: "national" }),
          id: {
            name: country.idName,
            value: country.buildId ? country.buildId(faker, birthDate) : null,
          },
          nat: country.id.toUpperCase(),
          sensitive: buildSensitiveData(technicalFaker, {
            email,
            uuid,
            countryCode: country.id.toUpperCase(),
          }),
        },
      ],
      info: {
        seed: faker.string.hexadecimal({ length: 16, casing: "lower", prefix: "" }),
        results: 1,
        page: 1,
        version: "1.4",
      },
    };

    return {
      json: JSON.stringify(payload, null, 2),
    };
  }

  Helpers.generateRandomUser = generateRandomUser;
})(globalThis.Helpers = globalThis.Helpers || {});
