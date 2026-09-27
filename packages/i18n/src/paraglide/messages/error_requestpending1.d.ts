export { error_requestpending1 as "error.requestPending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Requestpending1Inputs = {};
/**
* | output |
* | --- |
* | "There's already a pending request for this team." |
*
* @param {Error_Requestpending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_requestpending1: ((inputs?: Error_Requestpending1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Requestpending1Inputs, {
    locale?: "en" | "pt";
}, {}>;
