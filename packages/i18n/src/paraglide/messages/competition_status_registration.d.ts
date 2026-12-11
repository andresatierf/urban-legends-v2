export { competition_status_registration as "competition.status.registration" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Status_RegistrationInputs = {};
/**
* | output |
* | --- |
* | "Registration" |
*
* @param {Competition_Status_RegistrationInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_status_registration: ((inputs?: Competition_Status_RegistrationInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Status_RegistrationInputs, {
    locale?: "en" | "pt";
}, {}>;
