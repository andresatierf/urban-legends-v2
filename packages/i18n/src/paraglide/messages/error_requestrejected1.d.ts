export { error_requestrejected1 as "error.requestRejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Requestrejected1Inputs = {};
/**
* | output |
* | --- |
* | "This team has already turned down your request." |
*
* @param {Error_Requestrejected1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_requestrejected1: ((inputs?: Error_Requestrejected1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Requestrejected1Inputs, {
    locale?: "en" | "pt";
}, {}>;
