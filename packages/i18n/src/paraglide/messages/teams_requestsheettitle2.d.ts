export { teams_requestsheettitle2 as "teams.requestSheetTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Requestsheettitle2Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Request to join {team}" |
*
* @param {Teams_Requestsheettitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_requestsheettitle2: ((inputs: Teams_Requestsheettitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Requestsheettitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
