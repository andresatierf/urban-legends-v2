export { theme_light as "theme.light" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Theme_LightInputs = {};
/**
* | output |
* | --- |
* | "Light" |
*
* @param {Theme_LightInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const theme_light: ((inputs?: Theme_LightInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Theme_LightInputs, {
    locale?: "en" | "pt";
}, {}>;
