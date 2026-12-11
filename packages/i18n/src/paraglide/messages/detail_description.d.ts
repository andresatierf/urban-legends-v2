export { detail_description as "detail.description" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_DescriptionInputs = {};
/**
* | output |
* | --- |
* | "Description" |
*
* @param {Detail_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_description: ((inputs?: Detail_DescriptionInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_DescriptionInputs, {
    locale?: "en" | "pt";
}, {}>;
