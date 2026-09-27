export { configuration_maximum as "configuration.maximum" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_MaximumInputs = {};
/**
* | output |
* | --- |
* | "Maximum" |
*
* @param {Configuration_MaximumInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_maximum: ((inputs?: Configuration_MaximumInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_MaximumInputs, {
    locale?: "en" | "pt";
}, {}>;
