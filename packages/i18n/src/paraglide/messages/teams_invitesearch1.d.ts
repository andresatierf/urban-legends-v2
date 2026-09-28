export { teams_invitesearch1 as "teams.inviteSearch" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Invitesearch1Inputs = {};
/**
* | output |
* | --- |
* | "Search by name or email" |
*
* @param {Teams_Invitesearch1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_invitesearch1: ((inputs?: Teams_Invitesearch1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Invitesearch1Inputs, {
    locale?: "en" | "pt";
}, {}>;
