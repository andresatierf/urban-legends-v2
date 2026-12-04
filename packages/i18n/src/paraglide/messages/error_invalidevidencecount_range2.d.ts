export { error_invalidevidencecount_range2 as "error.invalidEvidenceCount.range" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidevidencecount_Range2Inputs = {
    min: NonNullable<unknown>;
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Add {min} to {max} images." |
*
* @param {Error_Invalidevidencecount_Range2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidevidencecount_range2: ((inputs: Error_Invalidevidencecount_Range2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidevidencecount_Range2Inputs, {
    locale?: "en" | "pt";
}, {}>;
