export { configuration_movetierup2 as "configuration.moveTierUp" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Movetierup2Inputs = {
    tier: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Move {tier} up" |
*
* @param {Configuration_Movetierup2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_movetierup2: ((inputs: Configuration_Movetierup2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Movetierup2Inputs, {
    locale?: "en" | "pt";
}, {}>;
