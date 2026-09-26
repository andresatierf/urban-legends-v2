export { error_configurationconflict1 as "error.configurationConflict" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Configurationconflict1Inputs = {};
/**
* | output |
* | --- |
* | "Someone else changed the rules while you were editing. Reload and try again." |
*
* @param {Error_Configurationconflict1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_configurationconflict1: ((inputs?: Error_Configurationconflict1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Configurationconflict1Inputs, {
    locale?: "en" | "pt";
}, {}>;
