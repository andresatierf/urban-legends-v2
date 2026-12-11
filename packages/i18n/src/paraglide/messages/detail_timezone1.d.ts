export { detail_timezone1 as "detail.timeZone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Detail_Timezone1Inputs = {};
/**
* | output |
* | --- |
* | "Time zone" |
*
* @param {Detail_Timezone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const detail_timezone1: ((inputs?: Detail_Timezone1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Detail_Timezone1Inputs, {
    locale?: "en" | "pt";
}, {}>;
