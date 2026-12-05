export { managemissions_action_close1 as "manageMissions.action.close" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Action_Close1Inputs = {};
/**
* | output |
* | --- |
* | "Close" |
*
* @param {Managemissions_Action_Close1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_action_close1: ((inputs?: Managemissions_Action_Close1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Action_Close1Inputs, {
    locale?: "en" | "pt";
}, {}>;
