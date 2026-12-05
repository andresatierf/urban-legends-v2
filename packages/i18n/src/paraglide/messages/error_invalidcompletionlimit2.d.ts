export { error_invalidcompletionlimit2 as "error.invalidCompletionLimit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidcompletionlimit2Inputs = {};
/**
* | output |
* | --- |
* | "The completion limit must be a whole number of at least 1, or unlimited." |
*
* @param {Error_Invalidcompletionlimit2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidcompletionlimit2: ((inputs?: Error_Invalidcompletionlimit2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidcompletionlimit2Inputs, {
    locale?: "en" | "pt";
}, {}>;
