export { competition_statusdraft1 as "competition.statusDraft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Statusdraft1Inputs = {};
/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Competition_Statusdraft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_statusdraft1: ((inputs?: Competition_Statusdraft1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Statusdraft1Inputs, {
    locale?: "en" | "pt";
}, {}>;
