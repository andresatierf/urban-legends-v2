export { teams_message as "teams.message" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_MessageInputs = {};
/**
* | output |
* | --- |
* | "Message (optional)" |
*
* @param {Teams_MessageInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_message: ((inputs?: Teams_MessageInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_MessageInputs, {
    locale?: "en" | "pt";
}, {}>;
