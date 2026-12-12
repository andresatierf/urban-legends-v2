export { teams_cancelinviteto2 as "teams.cancelInviteTo" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Cancelinviteto2Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Cancel invite to {name}" |
*
* @param {Teams_Cancelinviteto2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_cancelinviteto2: ((inputs: Teams_Cancelinviteto2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Cancelinviteto2Inputs, {
    locale?: "en" | "pt";
}, {}>;
