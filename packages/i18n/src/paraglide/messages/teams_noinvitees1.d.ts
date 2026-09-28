export { teams_noinvitees1 as "teams.noInvitees" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Noinvitees1Inputs = {};
/**
* | output |
* | --- |
* | "No one to invite matches that." |
*
* @param {Teams_Noinvitees1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_noinvitees1: ((inputs?: Teams_Noinvitees1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Noinvitees1Inputs, {
    locale?: "en" | "pt";
}, {}>;
