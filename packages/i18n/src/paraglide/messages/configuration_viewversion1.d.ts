export { configuration_viewversion1 as "configuration.viewVersion" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Viewversion1Inputs = {
    version: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "View version {version}" |
*
* @param {Configuration_Viewversion1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_viewversion1: ((inputs: Configuration_Viewversion1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Viewversion1Inputs, {
    locale?: "en" | "pt";
}, {}>;
