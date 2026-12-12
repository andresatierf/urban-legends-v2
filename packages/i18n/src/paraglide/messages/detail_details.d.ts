export { detail_details as "detail.details" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_DetailsInputs = {};
/**
* | output |
* | --- |
* | "Details" |
*
* @param {Detail_DetailsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_details: ((inputs?: Detail_DetailsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_DetailsInputs, {
    locale?: "en" | "pt";
}, {}>;
