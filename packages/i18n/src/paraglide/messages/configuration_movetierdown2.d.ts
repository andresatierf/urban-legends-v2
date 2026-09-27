export { configuration_movetierdown2 as "configuration.moveTierDown" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Movetierdown2Inputs = {
    tier: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Move {tier} down" |
*
* @param {Configuration_Movetierdown2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_movetierdown2: ((inputs: Configuration_Movetierdown2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Movetierdown2Inputs, {
    locale?: "en" | "pt";
}, {}>;
