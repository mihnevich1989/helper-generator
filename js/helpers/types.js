/**
 * @typedef {Object} HelperFieldOption
 * @property {string} value
 * @property {string} label
 */

/**
 * @typedef {Object} HelperFieldShowWhen
 * @property {string} field
 * @property {string} value
 */

/**
 * @typedef {Object} HelperField
 * @property {string} name
 * @property {"select" | "number" | "textarea" | "text" | "checkbox" | "tags"} type
 * @property {string} label
 * @property {HelperFieldOption[]} [options]
 * @property {string} [defaultValue]
 * @property {string} [placeholder]
 * @property {number} [rows]
 * @property {"off" | "soft" | "hard"} [wrap]
 * @property {number} [min]
 * @property {number} [max]
 * @property {HelperFieldShowWhen} [showWhen]
 * @property {boolean} [selectAllOnFocus]
 * @property {boolean} [wide]
 * @property {boolean} [fillCurrentUserAgent]
 */

/**
 * @typedef {Object} HelperResultField
 * @property {string} key
 * @property {string} label
 * @property {"text" | "image"} [kind]
 */

/**
 * @typedef {Object} HelperDefinition
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {"generator" | "formatter" | "comparer" | "detector"} [mode]
 * @property {boolean} [hideHistory]
 * @property {string} [resultsTitle]
 * @property {string} [emptyResult]
 * @property {HelperField[]} fields
 * @property {HelperResultField[]} resultFields
 * @property {(values: Record<string, string>) => Record<string, string> | Promise<Record<string, string>>} generate
 */

export {};
