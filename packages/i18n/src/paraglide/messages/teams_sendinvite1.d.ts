export { teams_sendinvite1 as "teams.sendInvite" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Sendinvite1Inputs = {};
/**
* | output |
* | --- |
* | "Send invite" |
*
* @param {Teams_Sendinvite1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_sendinvite1: ((inputs?: Teams_Sendinvite1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Sendinvite1Inputs, {
    locale?: "en" | "pt";
}, {}>;
