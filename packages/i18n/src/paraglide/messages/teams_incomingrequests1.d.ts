export { teams_incomingrequests1 as "teams.incomingRequests" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Incomingrequests1Inputs = {};
/**
* | output |
* | --- |
* | "Requests to join" |
*
* @param {Teams_Incomingrequests1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_incomingrequests1: ((inputs?: Teams_Incomingrequests1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Incomingrequests1Inputs, {
    locale?: "en" | "pt";
}, {}>;
