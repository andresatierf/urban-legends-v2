export { entries_emptytitle1 as "entries.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No entries yet" |
*
* @param {Entries_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_emptytitle1: ((inputs?: Entries_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
