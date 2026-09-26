export { error_unauthenticated as "error.unauthenticated" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_UnauthenticatedInputs = {};
/**
* | output |
* | --- |
* | "You need to sign in to do that." |
*
* @param {Error_UnauthenticatedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_unauthenticated: ((inputs?: Error_UnauthenticatedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_UnauthenticatedInputs, {
    locale?: "en" | "pt";
}, {}>;
