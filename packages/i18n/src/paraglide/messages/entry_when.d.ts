export { entry_when as "entry.when" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_WhenInputs = {};
/**
* | output |
* | --- |
* | "When" |
*
* @param {Entry_WhenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_when: ((inputs?: Entry_WhenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_WhenInputs, {
    locale?: "en" | "pt";
}, {}>;
