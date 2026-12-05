export { entries_evidencehint1 as "entries.evidenceHint" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Evidencehint1Inputs = {};
/**
* | output |
* | --- |
* | "JPEG, PNG or WebP, up to 10 MB each." |
*
* @param {Entries_Evidencehint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_evidencehint1: ((inputs?: Entries_Evidencehint1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Evidencehint1Inputs, {
    locale?: "en" | "pt";
}, {}>;
