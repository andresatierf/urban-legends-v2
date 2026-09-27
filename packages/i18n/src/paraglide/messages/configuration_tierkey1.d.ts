export { configuration_tierkey1 as "configuration.tierKey" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Tierkey1Inputs = {
    key: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Key: {key}" |
*
* @param {Configuration_Tierkey1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_tierkey1: ((inputs: Configuration_Tierkey1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Tierkey1Inputs, {
    locale?: "en" | "pt";
}, {}>;
