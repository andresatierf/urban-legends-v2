export { entry_emptytitle1 as "entry.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No entries yet" |
*
* @param {Entry_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_emptytitle1: ((inputs?: Entry_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
