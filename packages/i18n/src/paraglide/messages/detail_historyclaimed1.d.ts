export { detail_historyclaimed1 as "detail.historyClaimed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_Historyclaimed1Inputs = {};
/**
* | output |
* | --- |
* | "Claimed" |
*
* @param {Detail_Historyclaimed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_historyclaimed1: ((inputs?: Detail_Historyclaimed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_Historyclaimed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
