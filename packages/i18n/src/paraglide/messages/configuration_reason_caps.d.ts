export { configuration_reason_caps as "configuration.reason.caps" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reason_CapsInputs = {};
/**
* | output |
* | --- |
* | "How many Entries count in a day or a week." |
*
* @param {Configuration_Reason_CapsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reason_caps: ((inputs?: Configuration_Reason_CapsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reason_CapsInputs, {
    locale?: "en" | "pt";
}, {}>;
