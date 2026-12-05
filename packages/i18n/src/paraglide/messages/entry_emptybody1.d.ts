export { entry_emptybody1 as "entry.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "Entries your team records show up here." |
*
* @param {Entry_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_emptybody1: ((inputs?: Entry_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
