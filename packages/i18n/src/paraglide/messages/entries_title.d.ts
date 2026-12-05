export { entries_title as "entries.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_TitleInputs = {};
/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Entries_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_title: ((inputs?: Entries_TitleInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_TitleInputs, {
    locale?: "en" | "pt";
}, {}>;
