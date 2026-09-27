export { configuration_timezone as "configuration.timezone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_TimezoneInputs = {};
/**
* | output |
* | --- |
* | "Time zone" |
*
* @param {Configuration_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_timezone: ((inputs?: Configuration_TimezoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_TimezoneInputs, {
    locale?: "en" | "pt";
}, {}>;
