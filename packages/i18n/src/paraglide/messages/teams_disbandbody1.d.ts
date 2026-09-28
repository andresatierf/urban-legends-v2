export { teams_disbandbody1 as "teams.disbandBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Disbandbody1Inputs = {};
/**
* | output |
* | --- |
* | "You're its only member, so leaving deletes the Team and frees its name." |
*
* @param {Teams_Disbandbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_disbandbody1: ((inputs?: Teams_Disbandbody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Disbandbody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
