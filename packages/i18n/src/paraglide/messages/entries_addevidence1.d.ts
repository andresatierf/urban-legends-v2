export { entries_addevidence1 as "entries.addEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Addevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Add evidence" |
*
* @param {Entries_Addevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_addevidence1: ((inputs?: Entries_Addevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Addevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
