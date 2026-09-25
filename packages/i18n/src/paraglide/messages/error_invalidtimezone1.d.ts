export { error_invalidtimezone1 as "error.invalidTimezone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidtimezone1Inputs = {};
/**
* | output |
* | --- |
* | "That isn't a valid time zone." |
*
* @param {Error_Invalidtimezone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidtimezone1: ((inputs?: Error_Invalidtimezone1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidtimezone1Inputs, {
    locale?: "en" | "pt";
}, {}>;
