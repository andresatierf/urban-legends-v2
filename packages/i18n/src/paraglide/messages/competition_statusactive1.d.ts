export { competition_statusactive1 as "competition.statusActive" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Statusactive1Inputs = {};
/**
* | output |
* | --- |
* | "In progress" |
*
* @param {Competition_Statusactive1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_statusactive1: ((inputs?: Competition_Statusactive1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Statusactive1Inputs, {
    locale?: "en" | "pt";
}, {}>;
