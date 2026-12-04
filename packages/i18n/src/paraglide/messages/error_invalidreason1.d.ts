export { error_invalidreason1 as "error.invalidReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidreason1Inputs = {};
/**
* | output |
* | --- |
* | "A reason needs 1 to 200 characters." |
*
* @param {Error_Invalidreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidreason1: ((inputs?: Error_Invalidreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
