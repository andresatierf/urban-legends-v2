export { error_tierinuse2 as "error.tierInUse" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Tierinuse2Inputs = {};
/**
* | output |
* | --- |
* | "That tier is already used by entries, so it can't be removed." |
*
* @param {Error_Tierinuse2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_tierinuse2: ((inputs?: Error_Tierinuse2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Tierinuse2Inputs, {
    locale?: "en" | "pt";
}, {}>;
