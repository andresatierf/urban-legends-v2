export { configuration_save as "configuration.save" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_SaveInputs = {};
/**
* | output |
* | --- |
* | "Save" |
*
* @param {Configuration_SaveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_save: ((inputs?: Configuration_SaveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_SaveInputs, {
    locale?: "en" | "pt";
}, {}>;
