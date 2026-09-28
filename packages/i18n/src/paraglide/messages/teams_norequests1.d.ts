export { teams_norequests1 as "teams.noRequests" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Norequests1Inputs = {};
/**
* | output |
* | --- |
* | "No one is asking to join." |
*
* @param {Teams_Norequests1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_norequests1: ((inputs?: Teams_Norequests1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Norequests1Inputs, {
    locale?: "en" | "pt";
}, {}>;
