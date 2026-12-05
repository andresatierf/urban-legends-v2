export { entry_evidencegone1 as "entry.evidenceGone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Evidencegone1Inputs = {};
/**
* | output |
* | --- |
* | "This image is no longer available." |
*
* @param {Entry_Evidencegone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_evidencegone1: ((inputs?: Entry_Evidencegone1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Evidencegone1Inputs, {
    locale?: "en" | "pt";
}, {}>;
