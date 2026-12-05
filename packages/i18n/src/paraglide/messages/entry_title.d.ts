export { entry_title as "entry.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_TitleInputs = {};
/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Entry_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_title: ((inputs?: Entry_TitleInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_TitleInputs, {
    locale?: "en" | "pt";
}, {}>;
