export { entries_evidencegone1 as "entries.evidenceGone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Evidencegone1Inputs = {};
/**
* | output |
* | --- |
* | "This image is no longer available." |
*
* @param {Entries_Evidencegone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_evidencegone1: ((inputs?: Entries_Evidencegone1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Evidencegone1Inputs, {
    locale?: "en" | "pt";
}, {}>;
