export { entry_fulfil as "entry.fulfil" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_FulfilInputs = {};
/**
* | output |
* | --- |
* | "Confirm my part" |
*
* @param {Entry_FulfilInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_fulfil: ((inputs?: Entry_FulfilInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_FulfilInputs, {
    locale?: "en" | "pt";
}, {}>;
