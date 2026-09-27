export { configuration_removetier1 as "configuration.removeTier" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Removetier1Inputs = {
    tier: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {tier}" |
*
* @param {Configuration_Removetier1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_removetier1: ((inputs: Configuration_Removetier1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Removetier1Inputs, {
    locale?: "en" | "pt";
}, {}>;
