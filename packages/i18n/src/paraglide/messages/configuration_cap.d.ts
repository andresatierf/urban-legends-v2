export { configuration_cap as "configuration.cap" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_CapInputs = {
    n: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Cap {n}" |
*
* @param {Configuration_CapInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_cap: ((inputs: Configuration_CapInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_CapInputs, {
    locale?: "en" | "pt";
}, {}>;
