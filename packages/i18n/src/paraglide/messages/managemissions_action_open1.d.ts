export { managemissions_action_open1 as "manageMissions.action.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Action_Open1Inputs = {};
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Managemissions_Action_Open1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_action_open1: ((inputs?: Managemissions_Action_Open1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Action_Open1Inputs, {
    locale?: "en" | "pt";
}, {}>;
