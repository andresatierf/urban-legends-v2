export { detail_recordedby1 as "detail.recordedBy" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_Recordedby1Inputs = {};
/**
* | output |
* | --- |
* | "Recorded by" |
*
* @param {Detail_Recordedby1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_recordedby1: ((inputs?: Detail_Recordedby1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_Recordedby1Inputs, {
    locale?: "en" | "pt";
}, {}>;
