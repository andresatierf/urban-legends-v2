export { teams_invited as "teams.invited" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_InvitedInputs = {};
/**
* | output |
* | --- |
* | "Invited" |
*
* @param {Teams_InvitedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_invited: ((inputs?: Teams_InvitedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_InvitedInputs, {
    locale?: "en" | "pt";
}, {}>;
