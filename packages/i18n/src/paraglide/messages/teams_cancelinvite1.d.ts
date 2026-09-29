export { teams_cancelinvite1 as "teams.cancelInvite" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Cancelinvite1Inputs = {};
/**
* | output |
* | --- |
* | "Cancel invite" |
*
* @param {Teams_Cancelinvite1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_cancelinvite1: ((inputs?: Teams_Cancelinvite1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Cancelinvite1Inputs, {
    locale?: "en" | "pt";
}, {}>;
