export { entry_showmore1 as "entry.showMore" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Showmore1Inputs = {};
/**
* | output |
* | --- |
* | "Show more" |
*
* @param {Entry_Showmore1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_showmore1: ((inputs?: Entry_Showmore1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Showmore1Inputs, {
    locale?: "en" | "pt";
}, {}>;
