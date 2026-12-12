export { entry_section_whoreason1 as "entry.section.whoReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Section_Whoreason1Inputs = {};
/**
* | output |
* | --- |
* | "Group points need enough of the Team." |
*
* @param {Entry_Section_Whoreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_section_whoreason1: ((inputs?: Entry_Section_Whoreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Section_Whoreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
