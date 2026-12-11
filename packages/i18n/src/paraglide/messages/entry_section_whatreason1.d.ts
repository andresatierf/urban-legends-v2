export { entry_section_whatreason1 as "entry.section.whatReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Section_Whatreason1Inputs = {};
/**
* | output |
* | --- |
* | "The Tier sets the points." |
*
* @param {Entry_Section_Whatreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_section_whatreason1: ((inputs?: Entry_Section_Whatreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Section_Whatreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
