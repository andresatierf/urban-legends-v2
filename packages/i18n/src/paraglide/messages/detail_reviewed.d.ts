export { detail_reviewed as "detail.reviewed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_ReviewedInputs = {
    status: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Reviewed: {status}" |
*
* @param {Detail_ReviewedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_reviewed: ((inputs: Detail_ReviewedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_ReviewedInputs, {
    locale?: "en" | "pt";
}, {}>;
