export { error_nametaken1 as "error.nameTaken" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Nametaken1Inputs = {};
/**
* | output |
* | --- |
* | "Another competition already has that name." |
*
* @param {Error_Nametaken1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_nametaken1: ((inputs?: Error_Nametaken1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Nametaken1Inputs, {
    locale?: "en" | "pt";
}, {}>;
