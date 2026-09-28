export { teams_accept as "teams.accept" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_AcceptInputs = {};
/**
* | output |
* | --- |
* | "Accept" |
*
* @param {Teams_AcceptInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_accept: ((inputs?: Teams_AcceptInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_AcceptInputs, {
    locale?: "en" | "pt";
}, {}>;
