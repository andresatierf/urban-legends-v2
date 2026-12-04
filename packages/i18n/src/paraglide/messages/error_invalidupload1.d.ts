export { error_invalidupload1 as "error.invalidUpload" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidupload1Inputs = {};
/**
* | output |
* | --- |
* | "Upload a JPEG, PNG or WebP image of at most 10 MB." |
*
* @param {Error_Invalidupload1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidupload1: ((inputs?: Error_Invalidupload1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidupload1Inputs, {
    locale?: "en" | "pt";
}, {}>;
