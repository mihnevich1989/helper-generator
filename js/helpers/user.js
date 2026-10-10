(function (Helpers) {
  const getRandomInt = Helpers.getRandomInt;
  const getRandomItem = Helpers.getRandomItem;
  const padNumber = Helpers.padNumber;
  const generatePassport = Helpers.generatePassport;
  const generateIdCardDocumentNumber = Helpers.generateIdCardDocumentNumber;
  const generatePhone = Helpers.generatePhone;
  const generateIban = Helpers.generateIban;

  /**
   * @typedef {Object} BelarusNameSet
   * @property {readonly string[]} male
   * @property {readonly string[]} female
   */

  /**
   * @typedef {Object} ForeignPhoneConfig
   * @property {string} prefix
   * @property {readonly string[]} [codes]
   * @property {number} subscriberLength
   * @property {"ru" | "groups3" | "de" | "us" | "ua" | "lt" | "lv" | "ee" | "fr" | "it" | "gb"} format
   */

  /**
   * @typedef {Object} ForeignCountry
   * @property {string} id
   * @property {string} name
   * @property {BelarusNameSet} firstNames
   * @property {BelarusNameSet} lastNames
   * @property {string} ibanCountry
   * @property {number} ibanBbanLength
   * @property {string} [ibanBankLetters]
   * @property {readonly string[]} emailDomains
   * @property {readonly string[]} addresses
   * @property {ForeignPhoneConfig} phone
   * @property {"ru" | "ei" | "de" | "digits9" | "fc" | "digits8" | "letter8"} passportFormat
   * @property {"digits10" | "pl" | "digits11" | "ssn"} taxFormat
   */

  const LETTER_DIGIT_OFFSET = 55;

  const UNP9_WEIGHTS = Object.freeze([2, 4, 8, 3, 6, 7, 1, 2]);

  const CYRILLIC_TO_LATIN = Object.freeze({
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "e",
    ж: "zh",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "h",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "sch",
    ъ: "",
    ы: "y",
    ь: "",
    э: "e",
    ю: "yu",
    я: "ya",
  });

  /** @type {BelarusNameSet} */
  const BELARUS_FIRST_NAMES = Object.freeze({
    male: Object.freeze([
      "Александр",
      "Алексей",
      "Андрей",
      "Антон",
      "Артём",
      "Борис",
      "Вадим",
      "Валерий",
      "Виктор",
      "Виталий",
      "Владимир",
      "Владислав",
      "Геннадий",
      "Георгий",
      "Денис",
      "Дмитрий",
      "Егор",
      "Иван",
      "Игорь",
      "Кирилл",
      "Константин",
      "Леонид",
      "Максим",
      "Михаил",
      "Никита",
      "Николай",
      "Олег",
      "Павел",
      "Роман",
      "Руслан",
      "Сергей",
      "Станислав",
      "Степан",
      "Тимофей",
      "Фёдор",
      "Юрий",
      "Ярослав",
    ]),
    female: Object.freeze([
      "Александра",
      "Алина",
      "Анастасия",
      "Анна",
      "Валентина",
      "Валерия",
      "Вера",
      "Виктория",
      "Галина",
      "Дарья",
      "Евгения",
      "Екатерина",
      "Елена",
      "Ирина",
      "Кристина",
      "Ксения",
      "Людмила",
      "Марина",
      "Мария",
      "Надежда",
      "Наталья",
      "Оксана",
      "Ольга",
      "Полина",
      "Светлана",
      "София",
      "Татьяна",
      "Ульяна",
      "Юлия",
      "Яна",
    ]),
  });

  /** @type {BelarusNameSet} */
  const BELARUS_LAST_NAMES = Object.freeze({
    male: Object.freeze([
      "Богданович",
      "Василевич",
      "Гайдук",
      "Григорьев",
      "Жук",
      "Захаренко",
      "Иванов",
      "Карпенко",
      "Ковалёв",
      "Козлов",
      "Кравченко",
      "Кузнецов",
      "Лазарев",
      "Лебедев",
      "Мартынов",
      "Мельник",
      "Мороз",
      "Новик",
      "Павловский",
      "Петров",
      "Романов",
      "Савицкий",
      "Семёнов",
      "Сидоренко",
      "Смирнов",
      "Соколов",
      "Тарасов",
      "Фёдоров",
      "Чернявский",
      "Шевченко",
      "Яковлев",
    ]),
    female: Object.freeze([
      "Богданович",
      "Василевич",
      "Гайдук",
      "Григорьева",
      "Жук",
      "Захаренко",
      "Иванова",
      "Карпенко",
      "Ковалёва",
      "Козлова",
      "Кравченко",
      "Кузнецова",
      "Лазарева",
      "Лебедева",
      "Мартынова",
      "Мельник",
      "Мороз",
      "Новик",
      "Павловская",
      "Петрова",
      "Романова",
      "Савицкая",
      "Семёнова",
      "Сидоренко",
      "Смирнова",
      "Соколова",
      "Тарасова",
      "Фёдорова",
      "Чернявская",
      "Шевченко",
      "Яковлева",
    ]),
  });

  /** @type {BelarusNameSet} */
  const BELARUS_PATRONYMICS = Object.freeze({
    male: Object.freeze([
      "Александрович",
      "Алексеевич",
      "Андреевич",
      "Борисович",
      "Васильевич",
      "Викторович",
      "Владимирович",
      "Геннадьевич",
      "Дмитриевич",
      "Иванович",
      "Игоревич",
      "Константинович",
      "Леонидович",
      "Максимович",
      "Михайлович",
      "Никитич",
      "Николаевич",
      "Олегович",
      "Павлович",
      "Петрович",
      "Романович",
      "Сергеевич",
      "Станиславович",
      "Фёдорович",
      "Юрьевич",
    ]),
    female: Object.freeze([
      "Александровна",
      "Алексеевна",
      "Андреевна",
      "Борисовна",
      "Васильевна",
      "Викторовна",
      "Владимировна",
      "Геннадьевна",
      "Дмитриевна",
      "Ивановна",
      "Игоревна",
      "Константиновна",
      "Леонидовна",
      "Максимовна",
      "Михайловна",
      "Никитична",
      "Николаевна",
      "Олеговна",
      "Павловна",
      "Петровна",
      "Романовна",
      "Сергеевна",
      "Станиславовна",
      "Фёдоровна",
      "Юрьевна",
    ]),
  });

  const BELARUS_CITIES = Object.freeze([
    "Минск",
    "Брест",
    "Гродно",
    "Витебск",
    "Гомель",
    "Могилёв",
    "Барановичи",
    "Бобруйск",
    "Пинск",
    "Орша",
    "Борисов",
    "Солигорск",
    "Мозырь",
    "Лида",
    "Полоцк",
    "Новополоцк",
    "Молодечно",
    "Слуцк",
    "Жлобин",
    "Светлогорск",
    "Речица",
    "Жодино",
    "Слоним",
    "Кобрин",
    "Волковыск",
    "Калинковичи",
    "Рогачёв",
    "Осиповичи",
  ]);

  const BELARUS_STREET_TYPES = Object.freeze(["ул.", "пр-т", "пер.", "бул."]);

  const BELARUS_STREETS = Object.freeze([
    "Независимости",
    "Победителей",
    "Ленина",
    "Советская",
    "Кирова",
    "Якуба Коласа",
    "Притыцкого",
    "Машерова",
    "Кальварийская",
    "Тимирязева",
    "Дзержинского",
    "Максима Богдановича",
    "Сурганова",
    "Рокоссовского",
    "Пушкина",
    "Горького",
    "Октябрьская",
    "Мира",
    "Интернациональная",
    "Первомайская",
    "Чкалова",
    "Гагарина",
    "Кульман",
    "Веры Хоружей",
    "Богдановича",
    "Филимонова",
    "Ванеева",
    "Уральская",
    "Беды",
    "Логойский тракт",
  ]);

  const BELARUS_EMAIL_DOMAINS = Object.freeze([
    "mail.by",
    "tut.by",
    "inbox.by",
    "gmail.com",
    "mail.ru",
    "yandex.ru",
    "yahoo.com",
    "outlook.com",
    "hotmail.com",
    "icloud.com",
    "proton.me",
  ]);

  const BELARUS_LANDLINE_CODES = Object.freeze({
    Минск: "17",
    Брест: "162",
    Гродно: "152",
    Витебск: "212",
    Гомель: "232",
    Могилёв: "222",
    Барановичи: "163",
    Бобруйск: "225",
    Пинск: "165",
    Орша: "216",
    Борисов: "177",
    Солигорск: "174",
    Мозырь: "236",
    Лида: "154",
    Полоцк: "214",
    Новополоцк: "214",
    Молодечно: "176",
    Слуцк: "1795",
    Жлобин: "2334",
    Светлогорск: "2342",
    Речица: "2340",
    Жодино: "1775",
    Слоним: "1562",
    Кобрин: "1642",
    Волковыск: "1512",
    Калинковичи: "2345",
    Рогачёв: "2339",
    Осиповичи: "2235",
  });

  const BELARUS_PLATE_REGION = Object.freeze({
    Минск: 7,
    Брест: 1,
    Барановичи: 1,
    Пинск: 1,
    Кобрин: 1,
    Витебск: 2,
    Орша: 2,
    Полоцк: 2,
    Новополоцк: 2,
    Гомель: 3,
    Мозырь: 3,
    Жлобин: 3,
    Светлогорск: 3,
    Речица: 3,
    Калинковичи: 3,
    Рогачёв: 3,
    Гродно: 4,
    Лида: 4,
    Слоним: 4,
    Волковыск: 4,
    Борисов: 5,
    Солигорск: 5,
    Молодечно: 5,
    Слуцк: 5,
    Жодино: 5,
    Могилёв: 6,
    Бобруйск: 6,
    Осиповичи: 6,
  });

  const BELARUS_PLATE_LETTERS = Object.freeze(["A", "B", "C", "E", "H", "K", "M", "O", "P", "T", "X"]);

  const BELARUS_EMPLOYERS = Object.freeze([
    'ОАО "Беларуськалий"',
    'ОАО "Минский тракторный завод"',
    'ОАО "Беларусбанк"',
    'ОАО "Амкодор"',
    'ООО "Евроторг"',
    'РУП "Белтелеком"',
    'РУП "Белпочта"',
    'УО "Белорусский государственный университет"',
    'ГУ "Республиканский научно-практический центр"',
    'ОАО "Белагропромбанк"',
  ]);

  const BELARUS_POSITIONS = Object.freeze([
    "инженер",
    "бухгалтер",
    "экономист",
    "менеджер",
    "юрисконсульт",
    "водитель",
    "врач",
    "учитель",
    "программист",
    "специалист по продажам",
  ]);

  const BELARUS_DISTRICTS = Object.freeze([
    "Центрального",
    "Советского",
    "Ленинского",
    "Октябрьского",
    "Первомайского",
    "Московского",
  ]);

  const BELARUS_CARD_BRANDS = Object.freeze([
    { brand: "Belkart", prefix: "9112" },
    { brand: "Visa", prefix: "4374" },
    { brand: "Mastercard", prefix: "5463" },
  ]);

  const BLOOD_TYPES = Object.freeze(["A(II)+", "A(II)-", "B(III)+", "B(III)-", "AB(IV)+", "AB(IV)-", "O(I)+", "O(I)-"]);

  /** @type {readonly ForeignCountry[]} */
  const FOREIGN_COUNTRIES = Object.freeze([
    {
      id: "ru",
      name: "Россия",
      firstNames: Object.freeze({
        male: Object.freeze(["Алексей", "Михаил", "Николай", "Роман", "Кирилл", "Егор", "Артём", "Илья", "Глеб", "Тимур", "Даниил", "Степан"]),
        female: Object.freeze(["Анастасия", "Ирина", "Светлана", "Полина", "Алина", "Дарья", "Ксения", "Вероника", "Маргарита", "Елизавета", "Валерия", "Софья"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Соколов", "Морозов", "Волков", "Лебедев", "Козлов", "Новиков", "Морозов", "Зайцев", "Павлов", "Семёнов", "Голубев", "Виноградов"]),
        female: Object.freeze(["Соколова", "Морозова", "Волкова", "Лебедева", "Козлова", "Новикова", "Морозова", "Зайцева", "Павлова", "Семёнова", "Голубева", "Виноградова"]),
      }),
      ibanCountry: "KZ",
      ibanBbanLength: 16,
      emailDomains: Object.freeze(["mail.ru", "yandex.ru", "gmail.com", "inbox.ru", "bk.ru", "list.ru"]),
      addresses: Object.freeze([
        "г. Москва, ул. Тверская, д. {house}, кв. {apt}",
        "г. Санкт-Петербург, Невский пр., д. {house}, кв. {apt}",
        "г. Казань, ул. Баумана, д. {house}, кв. {apt}",
        "г. Новосибирск, Красный пр., д. {house}, кв. {apt}",
        "г. Екатеринбург, ул. Ленина, д. {house}, кв. {apt}",
        "г. Нижний Новгород, ул. Большая Покровская, д. {house}, кв. {apt}",
        "г. Самара, ул. Куйбышева, д. {house}, кв. {apt}",
        "г. Краснодар, ул. Красная, д. {house}, кв. {apt}",
      ]),
      phone: { prefix: "+7", codes: Object.freeze(["903", "905", "909", "916", "925", "926", "999"]), subscriberLength: 7, format: "ru" },
      passportFormat: "ru",
      taxFormat: "digits10",
    },
    {
      id: "pl",
      name: "Польша",
      firstNames: Object.freeze({
        male: Object.freeze(["Piotr", "Jakub", "Tomasz", "Mateusz", "Krzysztof", "Michal", "Adam", "Marcin", "Pawel", "Lukasz", "Bartosz", "Kamil"]),
        female: Object.freeze(["Anna", "Katarzyna", "Magdalena", "Joanna", "Aleksandra", "Agnieszka", "Monika", "Paulina", "Karolina", "Natalia", "Ewa", "Zuzanna"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Kowalski", "Nowak", "Wisniewski", "Wojcik", "Kaminski", "Lewandowski", "Zielinski", "Szymanski", "Wozniak", "Dabrowski", "Kozlowski", "Jankowski"]),
        female: Object.freeze(["Kowalska", "Nowak", "Wisniewska", "Wojcik", "Kaminska", "Lewandowska", "Zielinska", "Szymanska", "Wozniak", "Dabrowska", "Kozlowska", "Jankowska"]),
      }),
      ibanCountry: "PL",
      ibanBbanLength: 24,
      emailDomains: Object.freeze(["wp.pl", "gmail.com", "onet.pl", "interia.pl", "o2.pl"]),
      addresses: Object.freeze([
        "ul. Marszalkowska {house}, 00-102 Warszawa",
        "ul. Piotrkowska {house}, 90-001 Lodz",
        "ul. Florianska {house}, 31-019 Krakow",
        "ul. Dluga {house}, 80-831 Gdansk",
        "ul. Swidnicka {house}, 50-066 Wroclaw",
        "ul. Pilsudskiego {house}, 61-808 Poznan",
      ]),
      phone: { prefix: "+48", subscriberLength: 9, format: "groups3" },
      passportFormat: "ei",
      taxFormat: "pl",
    },
    {
      id: "de",
      name: "Германия",
      firstNames: Object.freeze({
        male: Object.freeze(["Hans", "Lukas", "Jonas", "Felix", "Paul", "Leon", "Maximilian", "Tim", "Jan", "Niklas", "Finn", "Ben"]),
        female: Object.freeze(["Anna", "Laura", "Sophie", "Emma", "Mia", "Hannah", "Lea", "Lina", "Marie", "Clara", "Julia", "Lisa"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Mueller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Hoffmann", "Schaefer", "Koch", "Bauer"]),
        female: Object.freeze(["Mueller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Hoffmann", "Schaefer", "Koch", "Bauer"]),
      }),
      ibanCountry: "DE",
      ibanBbanLength: 18,
      emailDomains: Object.freeze(["gmail.com", "web.de", "gmx.de", "t-online.de", "outlook.de"]),
      addresses: Object.freeze([
        "Unter den Linden {house}, 10117 Berlin",
        "Maximilianstrasse {house}, 80539 Muenchen",
        "Koenigsallee {house}, 40212 Duesseldorf",
        "Zeil {house}, 60313 Frankfurt",
        "Reeperbahn {house}, 20359 Hamburg",
        "Prager Strasse {house}, 01069 Dresden",
      ]),
      phone: { prefix: "+49", codes: Object.freeze(["151", "152", "157", "159", "160", "170", "171"]), subscriberLength: 7, format: "de" },
      passportFormat: "de",
      taxFormat: "digits11",
    },
    {
      id: "us",
      name: "США",
      firstNames: Object.freeze({
        male: Object.freeze(["James", "Robert", "Michael", "David", "Daniel", "William", "Joseph", "Thomas", "Christopher", "Matthew", "Andrew", "Joshua"]),
        female: Object.freeze(["Emily", "Jessica", "Ashley", "Sarah", "Amanda", "Elizabeth", "Megan", "Lauren", "Stephanie", "Nicole", "Rachel", "Samantha"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Wilson", "Anderson", "Taylor", "Thomas"]),
        female: Object.freeze(["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Wilson", "Anderson", "Taylor", "Thomas"]),
      }),
      ibanCountry: "GB",
      ibanBbanLength: 18,
      ibanBankLetters: "NWBK",
      emailDomains: Object.freeze(["gmail.com", "outlook.com", "yahoo.com", "icloud.com", "aol.com", "hotmail.com"]),
      addresses: Object.freeze([
        "{num} Market Street, Apt {apt}, New York, NY 10001",
        "{num} Sunset Boulevard, Apt {apt}, Los Angeles, CA 90028",
        "{num} Michigan Avenue, Apt {apt}, Chicago, IL 60601",
        "{num} Congress Avenue, Apt {apt}, Austin, TX 78701",
        "{num} Pine Street, Apt {apt}, Seattle, WA 98101",
        "{num} Boylston Street, Apt {apt}, Boston, MA 02116",
      ]),
      phone: { prefix: "+1", codes: Object.freeze(["202", "212", "310", "312", "415", "617", "713"]), subscriberLength: 4, format: "us" },
      passportFormat: "digits9",
      taxFormat: "ssn",
    },
    {
      id: "ua",
      name: "Украина",
      firstNames: Object.freeze({
        male: Object.freeze(["Олександр", "Андрій", "Дмитро", "Сергій", "Максим", "Богдан", "Тарас", "Владислав", "Артем", "Іван", "Микола", "Роман"]),
        female: Object.freeze(["Олена", "Наталія", "Ірина", "Марія", "Юлія", "Катерина", "Анна", "Оксана", "Тетяна", "Світлана", "Дарина", "Софія"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Шевченко", "Коваленко", "Бондаренко", "Ткаченко", "Кравченко", "Мельник", "Бойко", "Савченко", "Лисенко", "Олійник", "Гончар", "Поліщук"]),
        female: Object.freeze(["Шевченко", "Коваленко", "Бондаренко", "Ткаченко", "Кравченко", "Мельник", "Бойко", "Савченко", "Лисенко", "Олійник", "Гончар", "Поліщук"]),
      }),
      ibanCountry: "UA",
      ibanBbanLength: 25,
      emailDomains: Object.freeze(["ukr.net", "gmail.com", "i.ua", "meta.ua", "outlook.com"]),
      addresses: Object.freeze([
        "м. Київ, вул. Хрещатик, буд. {house}, кв. {apt}",
        "м. Львів, пр. Свободи, буд. {house}, кв. {apt}",
        "м. Одеса, вул. Дерибасівська, буд. {house}, кв. {apt}",
        "м. Харків, вул. Сумська, буд. {house}, кв. {apt}",
        "м. Дніпро, пр. Дмитра Яворницького, буд. {house}, кв. {apt}",
        "м. Вінниця, вул. Соборна, буд. {house}, кв. {apt}",
      ]),
      phone: { prefix: "+380", codes: Object.freeze(["50", "63", "66", "67", "68", "73", "93", "95", "96", "97"]), subscriberLength: 7, format: "ua" },
      passportFormat: "fc",
      taxFormat: "digits10",
    },
    {
      id: "lt",
      name: "Литва",
      firstNames: Object.freeze({
        male: Object.freeze(["Jonas", "Tomas", "Andrius", "Mantas", "Lukas", "Vytautas", "Darius", "Mindaugas", "Karolis", "Justinas", "Tadas", "Paulius"]),
        female: Object.freeze(["Ieva", "Gabija", "Greta", "Austeja", "Emilija", "Monika", "Egle", "Rita", "Jurgita", "Simona", "Ugne", "Kotryna"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Kazlauskas", "Jankauskas", "Petrauskas", "Stankevicius", "Vasiliauskas", "Zukauskas", "Butkus", "Navickas", "Rimkus", "Paulauskas"]),
        female: Object.freeze(["Kazlauskaite", "Jankauskaite", "Petrauskaite", "Stankeviciute", "Vasiliauskaite", "Zukauskaite", "Butkute", "Navickaite", "Rimkute", "Paulauskaite"]),
      }),
      ibanCountry: "LT",
      ibanBbanLength: 16,
      emailDomains: Object.freeze(["gmail.com", "inbox.lt", "yahoo.com", "outlook.com"]),
      addresses: Object.freeze([
        "Gedimino pr. {house}, 01103 Vilnius",
        "Laisves al. {house}, 44240 Kaunas",
        "Liepu g. {house}, 92113 Klaipeda",
        "Respublikos g. {house}, 35170 Panevezys",
      ]),
      phone: { prefix: "+370", codes: Object.freeze(["6"]), subscriberLength: 7, format: "lt" },
      passportFormat: "digits8",
      taxFormat: "digits11",
    },
    {
      id: "kz",
      name: "Казахстан",
      firstNames: Object.freeze({
        male: Object.freeze(["Нурлан", "Асан", "Ерлан", "Даурен", "Тимур", "Арман", "Серик", "Бауыржан", "Алихан", "Диаз"]),
        female: Object.freeze(["Айгуль", "Алия", "Динара", "Асель", "Камила", "Мадина", "Сауле", "Жанар", "Айгерим", "Меруерт"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Нурланов", "Ахметов", "Сериков", "Ибраев", "Садыков", "Оспанов", "Каримов", "Тулегенов"]),
        female: Object.freeze(["Нурланова", "Ахметова", "Серикова", "Ибраева", "Садыкова", "Оспанова", "Каримова", "Тулегенова"]),
      }),
      ibanCountry: "KZ",
      ibanBbanLength: 16,
      emailDomains: Object.freeze(["mail.ru", "gmail.com", "yandex.kz", "inbox.ru"]),
      addresses: Object.freeze([
        "г. Астана, пр. Мангилик Ел, д. {house}, кв. {apt}",
        "г. Алматы, пр. Абая, д. {house}, кв. {apt}",
        "г. Шымкент, пр. Республики, д. {house}, кв. {apt}",
        "г. Караганда, ул. Гоголя, д. {house}, кв. {apt}",
      ]),
      phone: { prefix: "+7", codes: Object.freeze(["701", "702", "705", "707", "747", "777"]), subscriberLength: 7, format: "ru" },
      passportFormat: "letter8",
      taxFormat: "digits11",
    },
    {
      id: "lv",
      name: "Латвия",
      firstNames: Object.freeze({
        male: Object.freeze(["Janis", "Andris", "Kristaps", "Martins", "Edgars", "Roberts", "Arturs", "Rihards"]),
        female: Object.freeze(["Elina", "Liga", "Ilze", "Kristine", "Anna", "Ieva", "Madara", "Santa"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Berzins", "Kalnins", "Ozolins", "Jansons", "Liepins", "Krastins", "Vitolins"]),
        female: Object.freeze(["Berzina", "Kalnina", "Ozolina", "Jansone", "Liepina", "Krastina", "Vitolins"]),
      }),
      ibanCountry: "LV",
      ibanBbanLength: 17,
      ibanBankLetters: "HABA",
      emailDomains: Object.freeze(["gmail.com", "inbox.lv", "apollo.lv", "outlook.com"]),
      addresses: Object.freeze([
        "Brivibas iela {house}, LV-1010 Riga",
        "Liela iela {house}, LV-3401 Liepaja",
        "Rigas iela {house}, LV-3001 Jelgava",
        "Valnu iela {house}, LV-1050 Riga",
      ]),
      phone: { prefix: "+371", codes: Object.freeze(["2"]), subscriberLength: 7, format: "lv" },
      passportFormat: "letter8",
      taxFormat: "digits11",
    },
    {
      id: "ee",
      name: "Эстония",
      firstNames: Object.freeze({
        male: Object.freeze(["Mart", "Andres", "Kristjan", "Toomas", "Jaan", "Priit", "Siim", "Karl"]),
        female: Object.freeze(["Mari", "Kadri", "Liis", "Anna", "Katrin", "Eva", "Helen", "Triin"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Tamm", "Saar", "Sepp", "Mets", "Kask", "Ilves", "Rebane", "Kukk"]),
        female: Object.freeze(["Tamm", "Saar", "Sepp", "Mets", "Kask", "Ilves", "Rebane", "Kukk"]),
      }),
      ibanCountry: "EE",
      ibanBbanLength: 16,
      emailDomains: Object.freeze(["gmail.com", "hot.ee", "mail.ee", "outlook.com"]),
      addresses: Object.freeze([
        "Pikk {house}, 10133 Tallinn",
        "Riia {house}, 51004 Tartu",
        "Keskväljak {house}, 20309 Narva",
        "Mere pst {house}, 10111 Tallinn",
      ]),
      phone: { prefix: "+372", codes: Object.freeze(["5"]), subscriberLength: 7, format: "ee" },
      passportFormat: "letter8",
      taxFormat: "digits11",
    },
    {
      id: "cz",
      name: "Чехия",
      firstNames: Object.freeze({
        male: Object.freeze(["Jan", "Petr", "Tomas", "Jakub", "Martin", "Lukas", "Ondrej", "Michal"]),
        female: Object.freeze(["Eva", "Anna", "Tereza", "Lucie", "Karolina", "Petra", "Veronika", "Barbora"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Novak", "Svoboda", "Novotny", "Dvorak", "Cerny", "Prochazka", "Kucera", "Vesely"]),
        female: Object.freeze(["Novakova", "Svobodova", "Novotna", "Dvorakova", "Cerna", "Prochazkova", "Kucerova", "Vesela"]),
      }),
      ibanCountry: "CZ",
      ibanBbanLength: 20,
      emailDomains: Object.freeze(["gmail.com", "seznam.cz", "email.cz", "outlook.com"]),
      addresses: Object.freeze([
        "Wenceslas Square {house}, 110 00 Praha",
        "Masarykova {house}, 602 00 Brno",
        "Preslovska {house}, 301 00 Plzen",
        "8. pěšího pluku {house}, 702 00 Ostrava",
      ]),
      phone: { prefix: "+420", subscriberLength: 9, format: "groups3" },
      passportFormat: "digits8",
      taxFormat: "digits10",
    },
    {
      id: "fr",
      name: "Франция",
      firstNames: Object.freeze({
        male: Object.freeze(["Pierre", "Louis", "Antoine", "Hugo", "Lucas", "Nathan", "Leo", "Gabriel"]),
        female: Object.freeze(["Camille", "Chloe", "Manon", "Lea", "Emma", "Jade", "Ines", "Louise"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand"]),
        female: Object.freeze(["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand"]),
      }),
      ibanCountry: "FR",
      ibanBbanLength: 23,
      emailDomains: Object.freeze(["gmail.com", "orange.fr", "free.fr", "outlook.fr", "yahoo.fr"]),
      addresses: Object.freeze([
        "{house} Rue de Rivoli, 75001 Paris",
        "{house} La Canebiere, 13001 Marseille",
        "{house} Rue de la Republique, 69001 Lyon",
        "{house} Cours Mirabeau, 13100 Aix-en-Provence",
      ]),
      phone: { prefix: "+33", codes: Object.freeze(["6", "7"]), subscriberLength: 8, format: "fr" },
      passportFormat: "letter8",
      taxFormat: "digits11",
    },
    {
      id: "it",
      name: "Италия",
      firstNames: Object.freeze({
        male: Object.freeze(["Luca", "Marco", "Alessandro", "Matteo", "Francesco", "Andrea", "Giovanni", "Lorenzo"]),
        female: Object.freeze(["Giulia", "Sofia", "Aurora", "Alice", "Ginevra", "Emma", "Giorgia", "Greta"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci"]),
        female: Object.freeze(["Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci"]),
      }),
      ibanCountry: "IT",
      ibanBbanLength: 23,
      ibanBankLetters: "X",
      emailDomains: Object.freeze(["gmail.com", "libero.it", "alice.it", "outlook.it"]),
      addresses: Object.freeze([
        "Via del Corso {house}, 00186 Roma",
        "Via Montenapoleone {house}, 20121 Milano",
        "Via Toledo {house}, 80134 Napoli",
        "Via dei Calzaiuoli {house}, 50122 Firenze",
      ]),
      phone: { prefix: "+39", codes: Object.freeze(["320", "330", "340", "347", "348", "349"]), subscriberLength: 7, format: "it" },
      passportFormat: "letter8",
      taxFormat: "digits11",
    },
    {
      id: "gb",
      name: "Великобритания",
      firstNames: Object.freeze({
        male: Object.freeze(["Oliver", "George", "Harry", "Jack", "Charlie", "Oscar", "Jacob", "Thomas"]),
        female: Object.freeze(["Olivia", "Amelia", "Isla", "Ava", "Emily", "Sophia", "Grace", "Freya"]),
      }),
      lastNames: Object.freeze({
        male: Object.freeze(["Smith", "Jones", "Taylor", "Brown", "Williams", "Wilson", "Evans", "Thomas"]),
        female: Object.freeze(["Smith", "Jones", "Taylor", "Brown", "Williams", "Wilson", "Evans", "Thomas"]),
      }),
      ibanCountry: "GB",
      ibanBbanLength: 18,
      ibanBankLetters: "HBUK",
      emailDomains: Object.freeze(["gmail.com", "outlook.com", "yahoo.co.uk", "btinternet.com", "icloud.com"]),
      addresses: Object.freeze([
        "{house} Baker Street, London NW1 6XE",
        "{house} Deansgate, Manchester M3 2BW",
        "{house} Buchanan Street, Glasgow G1 2FF",
        "{house} Queen Street, Cardiff CF10 2BJ",
      ]),
      phone: { prefix: "+44", codes: Object.freeze(["7400", "7477", "7700", "7898"]), subscriberLength: 6, format: "gb" },
      passportFormat: "digits9",
      taxFormat: "digits10",
    },
  ]);

  /**
   * @param {string} value
   * @returns {string}
   */
  function transliterate(value) {
    return value
      .split("")
      .map((symbol) => {
        const lower = symbol.toLowerCase();
        const mapped = CYRILLIC_TO_LATIN[lower];

        if (mapped === undefined) {
          return symbol;
        }

        if (symbol === lower) {
          return mapped;
        }

        return mapped.charAt(0).toUpperCase() + mapped.slice(1);
      })
      .join("");
  }

  /**
   * @param {string} firstName
   * @param {string} lastName
   * @param {string} domain
   * @returns {string}
   */
  function buildEmail(firstName, lastName, domain) {
    const local = `${transliterate(firstName)}.${transliterate(lastName)}`
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, "")
      .replace(/^\.+|\.+$/g, "");
    const suffix = padNumber(getRandomInt(1, 99), 2);

    return `${local}${suffix}@${domain}`;
  }

  /**
   * @param {"male" | "female"} gender
   * @returns {string}
   */
  function generateBelarusFullName(gender) {
    const firstName = getRandomItem(BELARUS_FIRST_NAMES[gender]);
    const lastName = getRandomItem(BELARUS_LAST_NAMES[gender]);
    const patronymic = getRandomItem(BELARUS_PATRONYMICS[gender]);

    return `${lastName} ${firstName} ${patronymic}`;
  }

  /**
   * @param {string} template
   * @returns {string}
   */
  function fillAddressTemplate(template) {
    return template
      .replaceAll("{house}", String(getRandomInt(1, 180)))
      .replaceAll("{apt}", String(getRandomInt(1, 220)))
      .replaceAll("{num}", String(100 + getRandomInt(0, 1800)));
  }

  /**
   * УНП из 9 цифр с контрольной суммой детектора DF (веса 2-4-8-3-6-7-1-2).
   * @returns {string}
   */
  function generateFilterUnp9() {
    const body = `${getRandomInt(1, 7)}${padNumber(getRandomInt(0, 9999999), 7)}`;
    const weightedSum = body.split("").reduce((sum, symbol, index) => {
      return sum + Number(symbol) * UNP9_WEIGHTS[index];
    }, 0);
    let checkDigit = weightedSum % 11;

    if (checkDigit === 10) {
      checkDigit = 0;
    }

    return `${body}${checkDigit}`;
  }

  /**
   * @param {string} value
   * @returns {string}
   */
  function expandIbanSymbols(value) {
    return value
      .split("")
      .map((symbol) => {
        if (symbol >= "0" && symbol <= "9") {
          return symbol;
        }

        return String(symbol.charCodeAt(0) - LETTER_DIGIT_OFFSET);
      })
      .join("");
  }

  /**
   * @param {string} digits
   * @returns {number}
   */
  function mod97(digits) {
    let remainder = 0;

    for (let index = 0; index < digits.length; index += 1) {
      remainder = (remainder * 10 + Number(digits[index])) % 97;
    }

    return remainder;
  }

  /**
   * @param {string} countryCode
   * @param {string} bban
   * @returns {string}
   */
  function generateForeignIban(countryCode, bban) {
    const remainder = mod97(expandIbanSymbols(`${bban}${countryCode}00`));
    const checkDigits = padNumber(98 - remainder, 2);

    return `${countryCode}${checkDigits}${bban}`;
  }

  /**
   * @param {number} length
   * @returns {string}
   */
  function randomDigits(length) {
    let result = "";

    while (result.length < length) {
      result += padNumber(getRandomInt(0, 99999999), 8);
    }

    return result.slice(0, length);
  }

  /**
   * @param {ForeignCountry} country
   * @returns {string}
   */
  function generateCountryIban(country) {
    const letterPrefix = country.ibanBankLetters ?? "";
    const digitLength = country.ibanBbanLength - letterPrefix.length;

    return generateForeignIban(country.ibanCountry, `${letterPrefix}${randomDigits(digitLength)}`);
  }

  /**
   * @param {string | undefined} requestedId
   * @returns {ForeignCountry}
   */
  function resolveForeignCountry(requestedId) {
    if (requestedId && requestedId !== "any") {
      const selected = FOREIGN_COUNTRIES.find((country) => country.id === requestedId);

      if (selected) {
        return selected;
      }
    }

    return getRandomItem(FOREIGN_COUNTRIES);
  }

  /**
   * @param {string | undefined} requested
   * @returns {"male" | "female"}
   */
  function resolveGender(requested) {
    if (requested === "male" || requested === "female") {
      return requested;
    }

    return getRandomItem(/** @type {const} */ (["male", "female"]));
  }

  /**
   * @param {ForeignCountry} country
   * @returns {string}
   */
  function generateForeignAddress(country) {
    return fillAddressTemplate(getRandomItem(country.addresses));
  }

  /**
   * Форматы, которые не должны срабатывать как PASSPORT_BY (2 буквы + 7 цифр).
   * @param {ForeignCountry} country
   * @returns {string}
   */
  function generateForeignPassport(country) {
    if (country.passportFormat === "ru") {
      return `${padNumber(getRandomInt(1000, 9999), 4)} ${padNumber(getRandomInt(0, 999999), 6)}`;
    }

    if (country.passportFormat === "ei") {
      return `EI${padNumber(getRandomInt(0, 9999999), 7)}`;
    }

    if (country.passportFormat === "de") {
      return `C${padNumber(getRandomInt(0, 99), 2)}X${padNumber(getRandomInt(0, 99), 2)}T${padNumber(getRandomInt(0, 99), 2)}`;
    }

    if (country.passportFormat === "digits9") {
      return padNumber(getRandomInt(100000000, 999999999), 9);
    }

    if (country.passportFormat === "fc") {
      return `FC${padNumber(getRandomInt(0, 999999), 6)}`;
    }

    if (country.passportFormat === "letter8") {
      return `${getRandomItem(/** @type {const} */ (["N", "Q", "I"]))} ${padNumber(getRandomInt(0, 99999999), 8)}`;
    }

    return padNumber(getRandomInt(10000000, 99999999), 8);
  }

  /**
   * @param {number} maxValue
   * @param {number} length
   * @returns {string}
   */
  function randomSubscriber(maxValue, length) {
    return padNumber(getRandomInt(0, maxValue), length);
  }

  /**
   * @param {ForeignCountry} country
   * @returns {{ display: string, compact: string }}
   */
  function generateForeignPhone(country) {
    const config = country.phone;
    const code = config.codes ? getRandomItem(config.codes) : "";
    const subscriber = randomSubscriber(10 ** config.subscriberLength - 1, config.subscriberLength);
    const compact = `${config.prefix}${code}${subscriber}`;

    if (config.format === "ru") {
      return {
        display: `${config.prefix} ${code} ${subscriber.slice(0, 3)}-${subscriber.slice(3, 5)}-${subscriber.slice(5)}`,
        compact,
      };
    }

    if (config.format === "groups3") {
      return {
        display: `${config.prefix} ${subscriber.slice(0, 3)} ${subscriber.slice(3, 6)} ${subscriber.slice(6)}`,
        compact,
      };
    }

    if (config.format === "de") {
      return {
        display: `${config.prefix} ${code} ${subscriber}`,
        compact,
      };
    }

    if (config.format === "us") {
      return {
        display: `${config.prefix} ${code} 555 ${subscriber}`,
        compact: `${config.prefix}${code}555${subscriber}`,
      };
    }

    if (config.format === "ua") {
      return {
        display: `${config.prefix} ${code} ${subscriber.slice(0, 3)} ${subscriber.slice(3, 5)} ${subscriber.slice(5)}`,
        compact,
      };
    }

    if (config.format === "lt") {
      return {
        display: `${config.prefix} ${code}${subscriber.slice(0, 2)} ${subscriber.slice(2)}`,
        compact,
      };
    }

    if (config.format === "lv") {
      return {
        display: `${config.prefix} ${code}${subscriber.slice(0, 1)} ${subscriber.slice(1, 4)} ${subscriber.slice(4)}`,
        compact,
      };
    }

    if (config.format === "ee") {
      return {
        display: `${config.prefix} ${code}${subscriber.slice(0, 3)} ${subscriber.slice(3)}`,
        compact,
      };
    }

    if (config.format === "fr") {
      return {
        display: `${config.prefix} ${code} ${subscriber.slice(0, 2)} ${subscriber.slice(2, 4)} ${subscriber.slice(4, 6)} ${subscriber.slice(6)}`,
        compact,
      };
    }

    if (config.format === "it") {
      return {
        display: `${config.prefix} ${code} ${subscriber.slice(0, 3)} ${subscriber.slice(3)}`,
        compact,
      };
    }

    return {
      display: `${config.prefix} ${code} ${subscriber}`,
      compact,
    };
  }

  /**
   * Налоговый номер страны, который не должен проходить UNP_BY.
   * @param {ForeignCountry} country
   * @returns {string}
   */
  function generateForeignTaxId(country) {
    if (country.taxFormat === "pl") {
      const raw = padNumber(getRandomInt(0, 9999999999), 10);

      return `${raw.slice(0, 3)}-${raw.slice(3, 6)}-${raw.slice(6, 8)}-${raw.slice(8)}`;
    }

    if (country.taxFormat === "ssn") {
      const area = padNumber(getRandomInt(1, 899), 3);
      const group = padNumber(getRandomInt(1, 99), 2);
      const serial = padNumber(getRandomInt(1, 9999), 4);
      const safeArea = area === "666" ? "665" : area;

      return `${safeArea}-${group}-${serial}`;
    }

    if (country.taxFormat === "digits10") {
      return padNumber(getRandomInt(1000000000, 9999999999), 10);
    }

    return padNumber(getRandomInt(10000000000, 39999999999), 11);
  }

  /**
   * @param {string[]} parts
   * @returns {string}
   */
  function joinFilterParts(parts) {
    return parts.filter(Boolean).join(", ");
  }

  /**
   * Собирает JSON профиля без служебных полей вывода.
   * @param {Record<string, unknown>} profile
   * @returns {string}
   */
  function buildUserJson(profile) {
    /** @type {Record<string, unknown>} */
    const payload = {};

    Object.entries(profile).forEach(([key, value]) => {
      if (key === "filterText" || key === "json" || value === "" || value === undefined) {
        return;
      }

      payload[key] = value;
    });

    return JSON.stringify(payload, null, 2);
  }

  /**
   * @param {string} formatted
   * @returns {Date}
   */
  function parseDotDate(formatted) {
    const [day, month, year] = formatted.split(".").map(Number);

    return new Date(year, month - 1, day);
  }

  /**
   * @param {Date} date
   * @returns {string}
   */
  function formatDotDate(date) {
    return `${padNumber(date.getDate(), 2)}.${padNumber(date.getMonth() + 1, 2)}.${date.getFullYear()}`;
  }

  /**
   * @param {Date} date
   * @param {number} years
   * @returns {Date}
   */
  function addYears(date, years) {
    return new Date(date.getFullYear() + years, date.getMonth(), date.getDate());
  }

  /**
   * @param {string} payload
   * @returns {string}
   */
  function luhnCheckDigit(payload) {
    let sum = 0;
    let shouldDouble = true;

    for (let index = payload.length - 1; index >= 0; index -= 1) {
      let value = Number(payload[index]);

      if (shouldDouble) {
        value *= 2;

        if (value > 9) {
          value -= 9;
        }
      }

      sum += value;
      shouldDouble = !shouldDouble;
    }

    return String((10 - (sum % 10)) % 10);
  }

  /**
   * @param {string} prefix
   * @param {number} length
   * @returns {string}
   */
  function generateLuhnNumber(prefix, length) {
    let body = prefix;

    while (body.length < length - 1) {
      body += String(getRandomInt(0, 9));
    }

    body = body.slice(0, length - 1);

    return `${body}${luhnCheckDigit(body)}`;
  }

  /**
   * @returns {{ city: string, full: string }}
   */
  function generateBelarusAddressParts() {
    const city = getRandomItem(BELARUS_CITIES);
    const streetType = getRandomItem(BELARUS_STREET_TYPES);
    const street = getRandomItem(BELARUS_STREETS);
    const house = String(getRandomInt(1, 180));
    const apartment = String(getRandomInt(1, 220));

    return {
      city,
      full: `г. ${city}, ${streetType} ${street}, д. ${house}, кв. ${apartment}`,
    };
  }

  /**
   * @param {string} city
   * @returns {string}
   */
  function generateLandline(city) {
    const code = BELARUS_LANDLINE_CODES[city] ?? "17";
    const subscriberLength = code.length >= 4 ? 5 : 7;
    const subscriber = padNumber(getRandomInt(0, 10 ** subscriberLength - 1), subscriberLength);
    const grouped =
      subscriberLength === 7
        ? `${subscriber.slice(0, 3)}-${subscriber.slice(3, 5)}-${subscriber.slice(5)}`
        : `${subscriber.slice(0, 2)}-${subscriber.slice(2)}`;

    return `+375 ${code} ${grouped}`;
  }

  /**
   * @param {string} city
   * @returns {string}
   */
  function generatePassportIssuer(city) {
    if (city === "Минск" || city === "Брест" || city === "Гродно" || city === "Витебск" || city === "Гомель" || city === "Могилёв") {
      return `РОВД ${getRandomItem(BELARUS_DISTRICTS)} района г. ${city}`;
    }

    return `РОВД г. ${city}`;
  }

  /**
   * @param {string} city
   * @returns {string}
   */
  function generateVehiclePlate(city) {
    const region = BELARUS_PLATE_REGION[city] ?? 5;
    const letters = `${getRandomItem(BELARUS_PLATE_LETTERS)}${getRandomItem(BELARUS_PLATE_LETTERS)}`;

    return `${padNumber(getRandomInt(1, 9999), 4)} ${letters}-${region}`;
  }

  /**
   * @returns {string}
   */
  function generateVin() {
    const body = `${getRandomItem(BELARUS_PLATE_LETTERS)}${padNumber(getRandomInt(0, 99999999), 8)}${getRandomItem(BELARUS_PLATE_LETTERS)}${padNumber(getRandomInt(0, 9999999), 7)}`;

    return body.slice(0, 17);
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
   * @param {{ sub: string, email: string }} claims
   * @returns {string}
   */
  function buildBelarusToken(claims) {
    const issuedAt = Math.floor(Date.now() / 1000);
    const header = { alg: "HS256", typ: "JWT" };
    const body = {
      sub: claims.sub,
      email: claims.email,
      iat: issuedAt,
      exp: issuedAt + 3600,
    };
    const signature = `${padNumber(getRandomInt(0, 99999999), 8)}${padNumber(getRandomInt(0, 99999999), 8)}`;

    return `${toBase64Url(header)}.${toBase64Url(body)}.${signature}`;
  }

  /**
   * @param {Record<string, string>} options
   * @returns {Record<string, string>}
   */
  function generateBelarusUser(options) {
    const gender = resolveGender(options.gender);
    const passport = generatePassport({ gender });
    const phone = generatePhone();
    const iban = generateIban({
      bank: options.bank,
      accountType: "individual",
      currency: "byn",
    });
    const fullName = generateBelarusFullName(gender);
    const [lastName, firstName, patronymic = ""] = fullName.split(" ");
    const registration = generateBelarusAddressParts();
    const residence = generateBelarusAddressParts();
    const email = buildEmail(firstName, lastName, getRandomItem(BELARUS_EMAIL_DOMAINS));
    const unp = generateFilterUnp9();
    const employerUnp = generateFilterUnp9();
    const birthDate = parseDotDate(passport.birthDate);
    const issuedAt = addYears(birthDate, 14 + getRandomInt(0, 8));
    const safeIssuedAt = issuedAt.getTime() > Date.now() ? addYears(birthDate, 14) : issuedAt;
    const validUntil = addYears(safeIssuedAt, 10);
    const idIssuedAt = new Date(Math.max(safeIssuedAt.getTime(), new Date(2021, 0, 1).getTime()));
    const card = getRandomItem(BELARUS_CARD_BRANDS);
    const cardNumber = generateLuhnNumber(card.prefix, 16);
    const token = buildBelarusToken({ sub: passport.personalNumber, email });
    const maidenName =
      gender === "female" ? getRandomItem(BELARUS_LAST_NAMES.female) : "";
    const maritalStatus =
      gender === "female"
        ? getRandomItem(/** @type {const} */ (["не замужем", "замужем", "разведена"]))
        : getRandomItem(/** @type {const} */ (["холост", "женат", "разведён"]));
    const driverLicense = padNumber(getRandomInt(100000000, 999999999), 9);
    const idCard = generateIdCardDocumentNumber();
    const militaryId =
      gender === "male" ? `${getRandomItem(/** @type {const} */ (["АБ", "ВК", "ГМ"]))} ${padNumber(getRandomInt(0, 999999), 6)}` : "";
    const birthCertificate = `I-${padNumber(getRandomInt(1, 99), 2)} ${padNumber(getRandomInt(0, 999999), 6)}`;
    const plate = generateVehiclePlate(residence.city);
    const vin = generateVin();
    const vehicleCertificate = `${getRandomItem(/** @type {const} */ (["AB", "MC", "HB"]))} ${padNumber(getRandomInt(0, 999999), 6)}`;
    const cadastralNumber = `${padNumber(getRandomInt(100, 999), 3)}/${getRandomInt(1, 9)}-${padNumber(getRandomInt(0, 999999), 6)}`;
    const utilityAccount = padNumber(getRandomInt(0, 9999999999999), 13);
    const eripAccount = padNumber(getRandomInt(0, 9999999999999), 13);
    const employmentBook = `AT-${getRandomItem(/** @type {const} */ (["I", "II", "III"]))} ${padNumber(getRandomInt(0, 9999999), 7)}`;
    const clinicCard = padNumber(getRandomInt(0, 99999999), 8);
    const landline = generateLandline(residence.city);
    const employer = getRandomItem(BELARUS_EMPLOYERS);
    const position = getRandomItem(BELARUS_POSITIONS);
    const salaryByn = getRandomInt(1400, 4800);
    const taxOffice = `ИМНС по ${residence.city === "Минск" ? `${getRandomItem(BELARUS_DISTRICTS)} району г. Минска` : `г. ${residence.city}`}`;
    const clinic = `Городская поликлиника №${getRandomInt(1, 40)} г. ${residence.city}`;
    const expMonth = padNumber(getRandomInt(1, 12), 2);
    const expYear = String(new Date().getFullYear() + getRandomInt(1, 5)).slice(-2);
    const passportCompact = passport.seriesAndNumber.replace(/\s+/g, "");
    const filterText = joinFilterParts([
      `Клиент: ${fullName}`,
      `дата рождения ${passport.birthDate}`,
      `место рождения г. ${registration.city}`,
      `паспорт ${passportCompact}`,
      `личный номер ${passport.personalNumber}`,
      `ID-карта ${idCard}`,
      `водительское удостоверение ${driverLicense}`,
      militaryId ? `военный билет ${militaryId}` : "",
      `телефон ${phone.e164}`,
      `домашний ${landline}`,
      `прописка ${registration.full}`,
      `проживание ${residence.full}`,
      `email ${email}`,
      `УНП ${unp}`,
      `ФСЗН ${passport.personalNumber}`,
      `IBAN ${iban.iban}`,
      `BIC ${iban.bic}`,
      `карта ${cardNumber}`,
      `госномер ${plate}`,
      `VIN ${vin}`,
      `кадастр ${cadastralNumber}`,
      `лицевой счёт ${utilityAccount}`,
      `ЕРИП ${eripAccount}`,
      `работа ${employer}`,
      `УНП работодателя ${employerUnp}`,
    ]);

    const profile = {
      residentType: "Житель РБ",
      country: "Беларусь",
      citizenship: "Республика Беларусь",
      gender: gender === "male" ? "мужской" : "женский",
      name: {
        lastName,
        firstName,
        patronymic,
        maidenName,
        fullName,
      },
      birth: {
        date: passport.birthDate,
        place: `г. ${registration.city}`,
      },
      maritalStatus,
      documents: {
        passport: {
          seriesAndNumber: passport.seriesAndNumber,
          personalNumber: passport.personalNumber,
          issuedBy: generatePassportIssuer(registration.city),
          issuedAt: formatDotDate(safeIssuedAt),
          validUntil: formatDotDate(validUntil),
        },
        idCard: {
          identificationNumber: passport.personalNumber,
          number: idCard,
          issuedAt: formatDotDate(idIssuedAt),
          validUntil: formatDotDate(addYears(idIssuedAt, 10)),
        },
        driverLicense: {
          number: driverLicense,
          categories: "B",
          issuedAt: formatDotDate(addYears(birthDate, 18)),
          validUntil: formatDotDate(addYears(birthDate, 28)),
        },
        militaryId: militaryId || null,
        birthCertificate,
      },
      tax: {
        unp,
        fszn: passport.personalNumber,
        taxOffice,
      },
      contacts: {
        mobile: phone.international,
        mobileE164: phone.e164,
        landline,
        email,
      },
      addresses: {
        registration: registration.full,
        residence: residence.full,
        cadastralNumber,
        utilityAccount,
        eripAccount,
      },
      employment: {
        employer,
        employerUnp,
        position,
        salaryByn,
        employmentBook,
      },
      bank: {
        name: iban.bank,
        bic: iban.bic,
        iban: iban.iban,
        currency: iban.currency,
        card: {
          brand: card.brand,
          number: cardNumber,
          expiration: `${expMonth}/${expYear}`,
          cvv: padNumber(getRandomInt(0, 999), 3),
          pin: padNumber(getRandomInt(0, 9999), 4),
        },
        internetBanking: {
          login: `${transliterate(lastName).toLowerCase()}${padNumber(getRandomInt(1, 99), 2)}`,
          password: `${transliterate(firstName)}${padNumber(getRandomInt(1000, 9999), 4)}!`,
          sessionToken: token,
        },
      },
      vehicle: {
        plate,
        vin,
        registrationCertificate: vehicleCertificate,
      },
      health: {
        clinic,
        clinicCardNumber: clinicCard,
        bloodType: getRandomItem(BLOOD_TYPES),
      },
    };

    return {
      json: buildUserJson(profile),
      filterText,
    };
  }

  /**
   * @param {Record<string, string>} options
   * @returns {Record<string, string>}
   */
  function generateForeignUser(options) {
    const gender = resolveGender(options.gender);
    const country = resolveForeignCountry(options.country);
    const firstName = getRandomItem(country.firstNames[gender]);
    const lastName = getRandomItem(country.lastNames[gender]);
    const fullName = `${lastName} ${firstName}`;
    const passport = generateForeignPassport(country);
    const phone = generateForeignPhone(country);
    const address = generateForeignAddress(country);
    const email = buildEmail(firstName, lastName, getRandomItem(country.emailDomains));
    const unp = generateForeignTaxId(country);
    const iban = generateCountryIban(country);
    const birthDate = generatePassport({ gender }).birthDate;
    const filterText = joinFilterParts([
      `Клиент: ${fullName}`,
      `дата рождения ${birthDate}`,
      `паспорт ${passport}`,
      `телефон ${phone.compact}`,
      `адрес ${address}`,
      `email ${email}`,
      `налоговый номер ${unp}`,
      `IBAN ${iban}`,
    ]);

    const profile = {
      residentType: "Иностранный житель",
      country: country.name,
      fullName,
      birthDate,
      passport,
      personalNumber: "",
      phone: phone.display,
      address,
      email,
      unp,
      iban,
      filterText,
    };

    return {
      ...profile,
      json: buildUserJson(profile),
    };
  }

  /**
   * Собирает тестовый профиль для проверки дата-фильтрации.
   * @param {Record<string, string>} [options]
   * @returns {Promise<Record<string, string>> | Record<string, string>}
   */
  function generateUser(options = {}) {
    if (options.residentType === "random") {
      if (typeof Helpers.generateRandomUser !== "function") {
        throw new Error("Сначала подключите локальный генератор Faker.");
      }

      return Helpers.generateRandomUser(options);
    }

    if (!generatePassport || !generateIdCardDocumentNumber || !generatePhone || !generateIban) {
      throw new Error("Сначала подключите генераторы паспорта, ID-карты, телефона и IBAN.");
    }

    return generateBelarusUser(options);
  }

  /** @type {import("./types.js").HelperDefinition} */
  const userHelper = {
    id: "user",
    title: "Пользователь",
    hideHistory: true,
    description:
      "Житель РБ — JSON и текст для фильтра с BY-документами, счетами, картой и контактами. Случайный — один JSON в формате randomuser.me, собирается офлайн через Faker.",
    fields: [
      {
        name: "residentType",
        type: "select",
        label: "Тип жителя",
        defaultValue: "belarus",
        options: [
          { value: "belarus", label: "Житель РБ" },
          { value: "random", label: "Случайный" },
        ],
      },
      {
        name: "nat",
        type: "select",
        label: "Национальность",
        defaultValue: "any",
        showWhen: { field: "residentType", value: "random" },
        options: [
          { value: "any", label: "Любая" },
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
        ],
      },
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
        name: "bank",
        type: "select",
        label: "Банк IBAN",
        defaultValue: "alfa",
        showWhen: { field: "residentType", value: "belarus" },
        options: [
          { value: "any", label: "Любой" },
          { value: "alfa", label: "Альфа-Банк" },
          { value: "belarusbank", label: "Беларусбанк" },
          { value: "prior", label: "Приорбанк" },
          { value: "mtbank", label: "МТБанк" },
          { value: "belinvest", label: "Белинвестбанк" },
        ],
      },
    ],
    resultFields: [
      { key: "json", label: "JSON" },
      { key: "filterText", label: "Текст для фильтра" },
    ],
    generate: generateUser,
  };

  Helpers.generateUser = generateUser;
  Helpers.userHelper = userHelper;
})(globalThis.Helpers = globalThis.Helpers || {});
