export { error_competitionnotactive2 as "error.competitionNotActive" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Competitionnotactive2Inputs = {};
/**
* | output |
* | --- |
* | "Entries can only be recorded or changed while the competition is running." |
*
* @param {Error_Competitionnotactive2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_competitionnotactive2: ((inputs?: Error_Competitionnotactive2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Competitionnotactive2Inputs, {
    locale?: "en" | "pt";
}, {}>;
