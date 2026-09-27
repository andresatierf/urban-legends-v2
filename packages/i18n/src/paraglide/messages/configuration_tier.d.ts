export { configuration_tier as "configuration.tier" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_TierInputs = {
    n: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Tier {n}" |
*
* @param {Configuration_TierInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_tier: ((inputs: Configuration_TierInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_TierInputs, {
    locale?: "en" | "pt";
}, {}>;
