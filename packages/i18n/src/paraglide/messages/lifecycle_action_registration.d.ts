export { lifecycle_action_registration as "lifecycle.action.registration" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Action_RegistrationInputs = {};
/**
* | output |
* | --- |
* | "Open registration" |
*
* @param {Lifecycle_Action_RegistrationInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_action_registration: ((inputs?: Lifecycle_Action_RegistrationInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Action_RegistrationInputs, {
    locale?: "en" | "pt";
}, {}>;
