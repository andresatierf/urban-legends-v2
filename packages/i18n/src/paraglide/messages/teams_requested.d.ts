export { teams_requested as "teams.requested" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_RequestedInputs = {};
/**
* | output |
* | --- |
* | "Requested" |
*
* @param {Teams_RequestedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_requested: ((inputs?: Teams_RequestedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_RequestedInputs, {
    locale?: "en" | "pt";
}, {}>;
