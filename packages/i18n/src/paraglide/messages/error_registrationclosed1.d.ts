export { error_registrationclosed1 as "error.registrationClosed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Registrationclosed1Inputs = {};
/**
* | output |
* | --- |
* | "Registration is closed for this competition." |
*
* @param {Error_Registrationclosed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_registrationclosed1: ((inputs?: Error_Registrationclosed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Registrationclosed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
