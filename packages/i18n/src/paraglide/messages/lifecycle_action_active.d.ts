export { lifecycle_action_active as "lifecycle.action.active" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Action_ActiveInputs = {};
/**
* | output |
* | --- |
* | "Start" |
*
* @param {Lifecycle_Action_ActiveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_action_active: ((inputs?: Lifecycle_Action_ActiveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Action_ActiveInputs, {
    locale?: "en" | "pt";
}, {}>;
