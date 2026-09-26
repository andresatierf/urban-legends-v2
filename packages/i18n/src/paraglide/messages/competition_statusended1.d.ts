export { competition_statusended1 as "competition.statusEnded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Statusended1Inputs = {};
/**
* | output |
* | --- |
* | "Ended" |
*
* @param {Competition_Statusended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_statusended1: ((inputs?: Competition_Statusended1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Statusended1Inputs, {
    locale?: "en" | "pt";
}, {}>;
