export { error_invalidevidencecount2 as "error.invalidEvidenceCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidevidencecount2Inputs = {};
/**
* | output |
* | --- |
* | "That isn't the number of images this competition asks for." |
*
* @param {Error_Invalidevidencecount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidevidencecount2: ((inputs?: Error_Invalidevidencecount2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidevidencecount2Inputs, {
    locale?: "en" | "pt";
}, {}>;
