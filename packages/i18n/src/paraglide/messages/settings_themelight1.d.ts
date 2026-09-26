export { settings_themelight1 as "settings.themeLight" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Themelight1Inputs = {};
/**
* | output |
* | --- |
* | "Light" |
*
* @param {Settings_Themelight1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const settings_themelight1: ((inputs?: Settings_Themelight1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Themelight1Inputs, {
    locale?: "en" | "pt";
}, {}>;
