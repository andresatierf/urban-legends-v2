export { competition_switchempty1 as "competition.switchEmpty" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Switchempty1Inputs = {};
/**
* | output |
* | --- |
* | "No competitions to show." |
*
* @param {Competition_Switchempty1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_switchempty1: ((inputs?: Competition_Switchempty1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Switchempty1Inputs, {
    locale?: "en" | "pt";
}, {}>;
