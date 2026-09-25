export { error_forbidden as "error.forbidden" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_ForbiddenInputs = {};
/**
* | output |
* | --- |
* | "You're not allowed to do that." |
*
* @param {Error_ForbiddenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_forbidden: ((inputs?: Error_ForbiddenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_ForbiddenInputs, {
    locale?: "en" | "pt";
}, {}>;
