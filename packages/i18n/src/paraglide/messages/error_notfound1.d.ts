export { error_notfound1 as "error.notFound" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Notfound1Inputs = {};
/**
* | output |
* | --- |
* | "We couldn't find that." |
*
* @param {Error_Notfound1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_notfound1: ((inputs?: Error_Notfound1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Notfound1Inputs, {
    locale?: "en" | "pt";
}, {}>;
