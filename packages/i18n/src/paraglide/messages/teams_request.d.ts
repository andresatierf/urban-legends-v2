export { teams_request as "teams.request" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_RequestInputs = {};
/**
* | output |
* | --- |
* | "Request" |
*
* @param {Teams_RequestInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_request: ((inputs?: Teams_RequestInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_RequestInputs, {
    locale?: "en" | "pt";
}, {}>;
