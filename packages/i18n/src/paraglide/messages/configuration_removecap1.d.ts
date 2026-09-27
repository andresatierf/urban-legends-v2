export { configuration_removecap1 as "configuration.removeCap" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Removecap1Inputs = {
    n: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove cap {n}" |
*
* @param {Configuration_Removecap1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_removecap1: ((inputs: Configuration_Removecap1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Removecap1Inputs, {
    locale?: "en" | "pt";
}, {}>;
