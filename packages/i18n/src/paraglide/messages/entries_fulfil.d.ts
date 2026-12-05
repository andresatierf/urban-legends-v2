export { entries_fulfil as "entries.fulfil" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_FulfilInputs = {};
/**
* | output |
* | --- |
* | "Fulfil" |
*
* @param {Entries_FulfilInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_fulfil: ((inputs?: Entries_FulfilInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_FulfilInputs, {
    locale?: "en" | "pt";
}, {}>;
