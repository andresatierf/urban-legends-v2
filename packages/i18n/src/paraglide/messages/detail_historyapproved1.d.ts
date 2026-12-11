export { detail_historyapproved1 as "detail.historyApproved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_Historyapproved1Inputs = {};
/**
* | output |
* | --- |
* | "Approved by a reviewer" |
*
* @param {Detail_Historyapproved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_historyapproved1: ((inputs?: Detail_Historyapproved1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_Historyapproved1Inputs, {
    locale?: "en" | "pt";
}, {}>;
