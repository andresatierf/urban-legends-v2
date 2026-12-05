export { entry_addevidence1 as "entry.addEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Addevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Add evidence" |
*
* @param {Entry_Addevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_addevidence1: ((inputs?: Entry_Addevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Addevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
