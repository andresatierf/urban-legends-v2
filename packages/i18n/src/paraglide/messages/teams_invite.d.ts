export { teams_invite as "teams.invite" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_InviteInputs = {};
/**
* | output |
* | --- |
* | "Invite" |
*
* @param {Teams_InviteInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_invite: ((inputs?: Teams_InviteInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_InviteInputs, {
    locale?: "en" | "pt";
}, {}>;
