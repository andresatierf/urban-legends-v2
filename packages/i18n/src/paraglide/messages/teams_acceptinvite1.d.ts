export { teams_acceptinvite1 as "teams.acceptInvite" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Acceptinvite1Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Accept invite from {team}" |
*
* @param {Teams_Acceptinvite1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_acceptinvite1: ((inputs: Teams_Acceptinvite1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Acceptinvite1Inputs, {
    locale?: "en" | "pt";
}, {}>;
