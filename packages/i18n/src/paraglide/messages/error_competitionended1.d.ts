export { error_competitionended1 as "error.competitionEnded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Competitionended1Inputs = {};
/**
* | output |
* | --- |
* | "This competition has ended and can't be changed." |
*
* @param {Error_Competitionended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_competitionended1: ((inputs?: Error_Competitionended1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Competitionended1Inputs, {
    locale?: "en" | "pt";
}, {}>;
