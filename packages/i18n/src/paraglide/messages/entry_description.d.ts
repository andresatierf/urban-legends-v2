export { entry_description as "entry.description" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_DescriptionInputs = {};
/**
* | output |
* | --- |
* | "Description (optional)" |
*
* @param {Entry_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_description: ((inputs?: Entry_DescriptionInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_DescriptionInputs, {
    locale?: "en" | "pt";
}, {}>;
