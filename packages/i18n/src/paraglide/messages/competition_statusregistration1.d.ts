export { competition_statusregistration1 as "competition.statusRegistration" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Statusregistration1Inputs = {};
/**
* | output |
* | --- |
* | "Registration open" |
*
* @param {Competition_Statusregistration1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_statusregistration1: ((inputs?: Competition_Statusregistration1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Statusregistration1Inputs, {
    locale?: "en" | "pt";
}, {}>;
