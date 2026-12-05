export { managemissions_action_reopen1 as "manageMissions.action.reopen" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Action_Reopen1Inputs = {};
/**
* | output |
* | --- |
* | "Reopen" |
*
* @param {Managemissions_Action_Reopen1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_action_reopen1: ((inputs?: Managemissions_Action_Reopen1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Action_Reopen1Inputs, {
    locale?: "en" | "pt";
}, {}>;
