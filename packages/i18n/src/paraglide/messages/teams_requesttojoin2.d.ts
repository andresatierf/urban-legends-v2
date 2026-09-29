export { teams_requesttojoin2 as "teams.requestToJoin" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Requesttojoin2Inputs = {};
/**
* | output |
* | --- |
* | "Request to join" |
*
* @param {Teams_Requesttojoin2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_requesttojoin2: ((inputs?: Teams_Requesttojoin2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Requesttojoin2Inputs, {
    locale?: "en" | "pt";
}, {}>;
