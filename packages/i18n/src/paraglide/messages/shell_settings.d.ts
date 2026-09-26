export { shell_settings as "shell.settings" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_SettingsInputs = {};
/**
* | output |
* | --- |
* | "Settings" |
*
* @param {Shell_SettingsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_settings: ((inputs?: Shell_SettingsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_SettingsInputs, {
    locale?: "en" | "pt";
}, {}>;
