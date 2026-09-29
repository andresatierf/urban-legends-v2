export { teams_sendrequest1 as "teams.sendRequest" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Sendrequest1Inputs = {};
/**
* | output |
* | --- |
* | "Send request" |
*
* @param {Teams_Sendrequest1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_sendrequest1: ((inputs?: Teams_Sendrequest1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Sendrequest1Inputs, {
    locale?: "en" | "pt";
}, {}>;
