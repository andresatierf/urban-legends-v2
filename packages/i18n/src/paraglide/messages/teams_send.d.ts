export { teams_send as "teams.send" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_SendInputs = {};
/**
* | output |
* | --- |
* | "Send" |
*
* @param {Teams_SendInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_send: ((inputs?: Teams_SendInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_SendInputs, {
    locale?: "en" | "pt";
}, {}>;
