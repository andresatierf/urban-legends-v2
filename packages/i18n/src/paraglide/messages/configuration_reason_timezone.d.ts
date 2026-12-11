export { configuration_reason_timezone as "configuration.reason.timezone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reason_TimezoneInputs = {};
/**
* | output |
* | --- |
* | "Every date and Cap window is read in this zone." |
*
* @param {Configuration_Reason_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reason_timezone: ((inputs?: Configuration_Reason_TimezoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reason_TimezoneInputs, {
    locale?: "en" | "pt";
}, {}>;
