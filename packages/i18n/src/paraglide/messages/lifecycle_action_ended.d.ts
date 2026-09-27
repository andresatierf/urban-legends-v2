export { lifecycle_action_ended as "lifecycle.action.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Action_EndedInputs = {};
/**
* | output |
* | --- |
* | "End" |
*
* @param {Lifecycle_Action_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_action_ended: ((inputs?: Lifecycle_Action_EndedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Action_EndedInputs, {
    locale?: "en" | "pt";
}, {}>;
