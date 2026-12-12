export { detail_historyrejected1 as "detail.historyRejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_Historyrejected1Inputs = {};
/**
* | output |
* | --- |
* | "Rejected by a reviewer" |
*
* @param {Detail_Historyrejected1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_historyrejected1: ((inputs?: Detail_Historyrejected1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_Historyrejected1Inputs, {
    locale?: "en" | "pt";
}, {}>;
