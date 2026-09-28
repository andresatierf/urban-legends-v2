export { teams_disband as "teams.disband" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_DisbandInputs = {};
/**
* | output |
* | --- |
* | "Leave and disband" |
*
* @param {Teams_DisbandInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_disband: ((inputs?: Teams_DisbandInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_DisbandInputs, {
    locale?: "en" | "pt";
}, {}>;
