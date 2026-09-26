export { status_registration as "status.registration" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Status_RegistrationInputs = {};
/**
* | output |
* | --- |
* | "Registration" |
*
* @param {Status_RegistrationInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const status_registration: ((inputs?: Status_RegistrationInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Status_RegistrationInputs, {
    locale?: "en" | "pt";
}, {}>;
