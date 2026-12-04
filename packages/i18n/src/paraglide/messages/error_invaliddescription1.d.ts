export { error_invaliddescription1 as "error.invalidDescription" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invaliddescription1Inputs = {};
/**
* | output |
* | --- |
* | "The description can be at most 280 characters." |
*
* @param {Error_Invaliddescription1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invaliddescription1: ((inputs?: Error_Invaliddescription1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invaliddescription1Inputs, {
    locale?: "en" | "pt";
}, {}>;
