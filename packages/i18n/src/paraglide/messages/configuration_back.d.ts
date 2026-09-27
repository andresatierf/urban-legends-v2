export { configuration_back as "configuration.back" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_BackInputs = {};
/**
* | output |
* | --- |
* | "Back to editor" |
*
* @param {Configuration_BackInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_back: ((inputs?: Configuration_BackInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_BackInputs, {
    locale?: "en" | "pt";
}, {}>;
