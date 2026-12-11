export { teams_declineinvite1 as "teams.declineInvite" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Declineinvite1Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Decline invite from {team}" |
*
* @param {Teams_Declineinvite1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_declineinvite1: ((inputs: Teams_Declineinvite1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Declineinvite1Inputs, {
    locale?: "en" | "pt";
}, {}>;
