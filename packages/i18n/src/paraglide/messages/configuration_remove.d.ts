export { configuration_remove as "configuration.remove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_RemoveInputs = {};
/**
* | output |
* | --- |
* | "Remove" |
*
* @param {Configuration_RemoveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_remove: ((inputs?: Configuration_RemoveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_RemoveInputs, {
    locale?: "en" | "pt";
}, {}>;
