export { entry_section_proofreason1 as "entry.section.proofReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Section_Proofreason1Inputs = {};
/**
* | output |
* | --- |
* | "Your own part. Others add theirs later." |
*
* @param {Entry_Section_Proofreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_section_proofreason1: ((inputs?: Entry_Section_Proofreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Section_Proofreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
