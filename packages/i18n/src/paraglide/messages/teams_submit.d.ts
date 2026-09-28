export { teams_submit as "teams.submit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_SubmitInputs = {};
/**
* | output |
* | --- |
* | "Create team" |
*
* @param {Teams_SubmitInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_submit: ((inputs?: Teams_SubmitInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_SubmitInputs, {
    locale?: "en" | "pt";
}, {}>;
