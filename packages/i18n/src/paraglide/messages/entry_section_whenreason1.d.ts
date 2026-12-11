export { entry_section_whenreason1 as "entry.section.whenReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Section_Whenreason1Inputs = {};
/**
* | output |
* | --- |
* | "When it happened, in the Competition's time." |
*
* @param {Entry_Section_Whenreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_section_whenreason1: ((inputs?: Entry_Section_Whenreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Section_Whenreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
