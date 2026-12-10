export { teams_invitepick1 as "teams.invitePick" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Invitepick1Inputs = {};
/**
* | output |
* | --- |
* | "Search for someone and pick them to invite." |
*
* @param {Teams_Invitepick1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_invitepick1: ((inputs?: Teams_Invitepick1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Invitepick1Inputs, {
    locale?: "en" | "pt";
}, {}>;
