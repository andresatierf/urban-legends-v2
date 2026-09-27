export { configuration_reload as "configuration.reload" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_ReloadInputs = {};
/**
* | output |
* | --- |
* | "Reload" |
*
* @param {Configuration_ReloadInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reload: ((inputs?: Configuration_ReloadInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_ReloadInputs, {
    locale?: "en" | "pt";
}, {}>;
