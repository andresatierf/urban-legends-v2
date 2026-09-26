export { competition_roleholder1 as "competition.roleHolder" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Roleholder1Inputs = {};
/**
* | output |
* | --- |
* | "You help run this competition. Manage it on the web." |
*
* @param {Competition_Roleholder1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_roleholder1: ((inputs?: Competition_Roleholder1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Roleholder1Inputs, {
    locale?: "en" | "pt";
}, {}>;
