export { teams_leavebody1 as "teams.leaveBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Leavebody1Inputs = {};
/**
* | output |
* | --- |
* | "You stop being a member of this Team." |
*
* @param {Teams_Leavebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_leavebody1: ((inputs?: Teams_Leavebody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Leavebody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
