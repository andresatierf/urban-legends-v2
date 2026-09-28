export { teams_rejected as "teams.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_RejectedInputs = {};
/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Teams_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_rejected: ((inputs?: Teams_RejectedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_RejectedInputs, {
    locale?: "en" | "pt";
}, {}>;
