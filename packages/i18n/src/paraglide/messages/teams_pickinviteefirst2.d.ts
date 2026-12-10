export { teams_pickinviteefirst2 as "teams.pickInviteeFirst" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Pickinviteefirst2Inputs = {};
/**
* | output |
* | --- |
* | "Pick someone to invite first." |
*
* @param {Teams_Pickinviteefirst2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_pickinviteefirst2: ((inputs?: Teams_Pickinviteefirst2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Pickinviteefirst2Inputs, {
    locale?: "en" | "pt";
}, {}>;
