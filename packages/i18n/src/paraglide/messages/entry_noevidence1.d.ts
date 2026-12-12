export { entry_noevidence1 as "entry.noEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Noevidence1Inputs = {};
/**
* | output |
* | --- |
* | "No evidence yet." |
*
* @param {Entry_Noevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_noevidence1: ((inputs?: Entry_Noevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Noevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
