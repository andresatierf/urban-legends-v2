export { error_invalidconfiguration1 as "error.invalidConfiguration" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidconfiguration1Inputs = {};
/**
* | output |
* | --- |
* | "Some of the rules aren't valid. Check the highlighted fields." |
*
* @param {Error_Invalidconfiguration1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidconfiguration1: ((inputs?: Error_Invalidconfiguration1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidconfiguration1Inputs, {
    locale?: "en" | "pt";
}, {}>;
