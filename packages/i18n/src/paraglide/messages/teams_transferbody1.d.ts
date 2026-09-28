export { teams_transferbody1 as "teams.transferBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Transferbody1Inputs = {};
/**
* | output |
* | --- |
* | "You stay on the Team as a member." |
*
* @param {Teams_Transferbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_transferbody1: ((inputs?: Teams_Transferbody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Transferbody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
