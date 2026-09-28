export { teams_requests as "teams.requests" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_RequestsInputs = {};
/**
* | output |
* | --- |
* | "Requests" |
*
* @param {Teams_RequestsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_requests: ((inputs?: Teams_RequestsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_RequestsInputs, {
    locale?: "en" | "pt";
}, {}>;
