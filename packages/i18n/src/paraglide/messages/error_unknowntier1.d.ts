export { error_unknowntier1 as "error.unknownTier" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Unknowntier1Inputs = {};
/**
* | output |
* | --- |
* | "That tier doesn't exist in this competition." |
*
* @param {Error_Unknowntier1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_unknowntier1: ((inputs?: Error_Unknowntier1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Unknowntier1Inputs, {
    locale?: "en" | "pt";
}, {}>;
