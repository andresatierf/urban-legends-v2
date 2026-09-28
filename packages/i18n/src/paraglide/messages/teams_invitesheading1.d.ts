export { teams_invitesheading1 as "teams.invitesHeading" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Invitesheading1Inputs = {};
/**
* | output |
* | --- |
* | "Sent invites" |
*
* @param {Teams_Invitesheading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_invitesheading1: ((inputs?: Teams_Invitesheading1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Invitesheading1Inputs, {
    locale?: "en" | "pt";
}, {}>;
