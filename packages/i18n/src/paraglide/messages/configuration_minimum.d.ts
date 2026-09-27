export { configuration_minimum as "configuration.minimum" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_MinimumInputs = {};
/**
* | output |
* | --- |
* | "Minimum" |
*
* @param {Configuration_MinimumInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_minimum: ((inputs?: Configuration_MinimumInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_MinimumInputs, {
    locale?: "en" | "pt";
}, {}>;
