export { teams_cancelrequest1 as "teams.cancelRequest" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Cancelrequest1Inputs = {};
/**
* | output |
* | --- |
* | "Cancel request" |
*
* @param {Teams_Cancelrequest1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_cancelrequest1: ((inputs?: Teams_Cancelrequest1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Cancelrequest1Inputs, {
    locale?: "en" | "pt";
}, {}>;
