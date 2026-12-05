export { entries_replaceevidence1 as "entries.replaceEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Replaceevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Replace evidence" |
*
* @param {Entries_Replaceevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_replaceevidence1: ((inputs?: Entries_Replaceevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Replaceevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
