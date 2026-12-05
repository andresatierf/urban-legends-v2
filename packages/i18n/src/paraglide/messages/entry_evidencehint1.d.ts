export { entry_evidencehint1 as "entry.evidenceHint" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Evidencehint1Inputs = {};
/**
* | output |
* | --- |
* | "JPEG, PNG or WebP, up to 10 MB each." |
*
* @param {Entry_Evidencehint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_evidencehint1: ((inputs?: Entry_Evidencehint1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Evidencehint1Inputs, {
    locale?: "en" | "pt";
}, {}>;
