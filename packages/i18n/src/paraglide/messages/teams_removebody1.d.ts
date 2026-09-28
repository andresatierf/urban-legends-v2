export { teams_removebody1 as "teams.removeBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Removebody1Inputs = {};
/**
* | output |
* | --- |
* | "They stop being a member and are told they were removed." |
*
* @param {Teams_Removebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_removebody1: ((inputs?: Teams_Removebody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Removebody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
