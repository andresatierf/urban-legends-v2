export { teams_joinpolicylegend2 as "teams.joinPolicyLegend" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Joinpolicylegend2Inputs = {};
/**
* | output |
* | --- |
* | "Who can join" |
*
* @param {Teams_Joinpolicylegend2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_joinpolicylegend2: ((inputs?: Teams_Joinpolicylegend2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Joinpolicylegend2Inputs, {
    locale?: "en" | "pt";
}, {}>;
