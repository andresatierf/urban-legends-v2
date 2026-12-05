export { managemissions_action_remove1 as "manageMissions.action.remove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Action_Remove1Inputs = {};
/**
* | output |
* | --- |
* | "Delete draft" |
*
* @param {Managemissions_Action_Remove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_action_remove1: ((inputs?: Managemissions_Action_Remove1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Action_Remove1Inputs, {
    locale?: "en" | "pt";
}, {}>;
