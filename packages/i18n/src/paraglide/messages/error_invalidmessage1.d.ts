export { error_invalidmessage1 as "error.invalidMessage" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidmessage1Inputs = {};
/**
* | output |
* | --- |
* | "The message can be at most 280 characters." |
*
* @param {Error_Invalidmessage1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidmessage1: ((inputs?: Error_Invalidmessage1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidmessage1Inputs, {
    locale?: "en" | "pt";
}, {}>;
