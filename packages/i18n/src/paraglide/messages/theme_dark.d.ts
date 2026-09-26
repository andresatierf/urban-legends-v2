export { theme_dark as "theme.dark" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Theme_DarkInputs = {};
/**
* | output |
* | --- |
* | "Dark" |
*
* @param {Theme_DarkInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const theme_dark: ((inputs?: Theme_DarkInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Theme_DarkInputs, {
    locale?: "en" | "pt";
}, {}>;
