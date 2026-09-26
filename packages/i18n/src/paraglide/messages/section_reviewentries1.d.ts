export { section_reviewentries1 as "section.reviewEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_Reviewentries1Inputs = {};
/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Section_Reviewentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_reviewentries1: ((inputs?: Section_Reviewentries1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_Reviewentries1Inputs, {
    locale?: "en" | "pt";
}, {}>;
