export { detail_history as "detail.history" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_HistoryInputs = {};
/**
* | output |
* | --- |
* | "History" |
*
* @param {Detail_HistoryInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_history: ((inputs?: Detail_HistoryInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_HistoryInputs, {
    locale?: "en" | "pt";
}, {}>;
