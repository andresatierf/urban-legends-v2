export { configuration_ended as "configuration.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_EndedInputs = {};
/**
* | output |
* | --- |
* | "This competition has ended, so its configuration is read-only." |
*
* @param {Configuration_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_ended: ((inputs?: Configuration_EndedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_EndedInputs, {
    locale?: "en" | "pt";
}, {}>;
