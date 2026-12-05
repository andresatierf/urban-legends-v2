export { entry_replaceevidence1 as "entry.replaceEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Replaceevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Replace evidence" |
*
* @param {Entry_Replaceevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_replaceevidence1: ((inputs?: Entry_Replaceevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Replaceevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
