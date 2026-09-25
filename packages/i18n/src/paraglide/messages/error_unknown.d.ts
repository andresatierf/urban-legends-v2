export { error_unknown as "error.unknown" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_UnknownInputs = {};
/**
* | output |
* | --- |
* | "Something went wrong. Try again." |
*
* @param {Error_UnknownInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_unknown: ((inputs?: Error_UnknownInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_UnknownInputs, {
    locale?: "en" | "pt";
}, {}>;
