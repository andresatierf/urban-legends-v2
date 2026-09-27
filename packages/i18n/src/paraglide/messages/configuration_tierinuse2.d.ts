export { configuration_tierinuse2 as "configuration.tierInUse" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Tierinuse2Inputs = {
    tiers: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Entries still use {tiers}, so the removed tiers were put back." |
*
* @param {Configuration_Tierinuse2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_tierinuse2: ((inputs: Configuration_Tierinuse2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Tierinuse2Inputs, {
    locale?: "en" | "pt";
}, {}>;
