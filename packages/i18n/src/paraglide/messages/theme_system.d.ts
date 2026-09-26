export { theme_system as "theme.system" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Theme_SystemInputs = {};
/**
* | output |
* | --- |
* | "System" |
*
* @param {Theme_SystemInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const theme_system: ((inputs?: Theme_SystemInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Theme_SystemInputs, {
    locale?: "en" | "pt";
}, {}>;
