export { entries_emptybody1 as "entries.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Entries your team records will show up here." |
*
* @param {Entries_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_emptybody1: ((inputs?: Entries_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
