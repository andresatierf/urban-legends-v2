export { error_completionlimitreached2 as "error.completionLimitReached" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Completionlimitreached2Inputs = {};
/**
* | output |
* | --- |
* | "This team has already used every completion of this mission." |
*
* @param {Error_Completionlimitreached2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_completionlimitreached2: ((inputs?: Error_Completionlimitreached2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Completionlimitreached2Inputs, {
    locale?: "en" | "pt";
}, {}>;
