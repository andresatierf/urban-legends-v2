export { entries_showmore1 as "entries.showMore" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Showmore1Inputs = {};
/**
* | output |
* | --- |
* | "Show more" |
*
* @param {Entries_Showmore1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_showmore1: ((inputs?: Entries_Showmore1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Showmore1Inputs, {
    locale?: "en" | "pt";
}, {}>;
