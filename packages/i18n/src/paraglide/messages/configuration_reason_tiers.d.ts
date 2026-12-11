export { configuration_reason_tiers as "configuration.reason.tiers" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reason_TiersInputs = {};
/**
* | output |
* | --- |
* | "What an Entry can be, and what each pays." |
*
* @param {Configuration_Reason_TiersInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reason_tiers: ((inputs?: Configuration_Reason_TiersInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reason_TiersInputs, {
    locale?: "en" | "pt";
}, {}>;
