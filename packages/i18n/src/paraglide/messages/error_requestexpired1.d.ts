export { error_requestexpired1 as "error.requestExpired" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Requestexpired1Inputs = {};
/**
* | output |
* | --- |
* | "That request has expired." |
*
* @param {Error_Requestexpired1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_requestexpired1: ((inputs?: Error_Requestexpired1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Requestexpired1Inputs, {
    locale?: "en" | "pt";
}, {}>;
