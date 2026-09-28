export { teams_requestsheading1 as "teams.requestsHeading" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Requestsheading1Inputs = {};
/**
* | output |
* | --- |
* | "Join requests" |
*
* @param {Teams_Requestsheading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_requestsheading1: ((inputs?: Teams_Requestsheading1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Requestsheading1Inputs, {
    locale?: "en" | "pt";
}, {}>;
