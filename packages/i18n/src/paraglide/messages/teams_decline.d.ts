export { teams_decline as "teams.decline" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_DeclineInputs = {};
/**
* | output |
* | --- |
* | "Decline" |
*
* @param {Teams_DeclineInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_decline: ((inputs?: Teams_DeclineInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_DeclineInputs, {
    locale?: "en" | "pt";
}, {}>;
