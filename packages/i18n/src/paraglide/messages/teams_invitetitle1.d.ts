export { teams_invitetitle1 as "teams.inviteTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Invitetitle1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Invite to {name}" |
*
* @param {Teams_Invitetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_invitetitle1: ((inputs: Teams_Invitetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Invitetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
