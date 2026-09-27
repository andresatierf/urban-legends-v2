export { configuration_restore as "configuration.restore" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_RestoreInputs = {};
/**
* | output |
* | --- |
* | "Restore" |
*
* @param {Configuration_RestoreInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_restore: ((inputs?: Configuration_RestoreInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_RestoreInputs, {
    locale?: "en" | "pt";
}, {}>;
