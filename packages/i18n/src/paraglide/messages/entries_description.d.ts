export { entries_description as "entries.description" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_DescriptionInputs = {};
/**
* | output |
* | --- |
* | "Description (optional)" |
*
* @param {Entries_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_description: ((inputs?: Entries_DescriptionInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_DescriptionInputs, {
    locale?: "en" | "pt";
}, {}>;
