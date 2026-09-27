export { configuration_view as "configuration.view" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_ViewInputs = {};
/**
* | output |
* | --- |
* | "View" |
*
* @param {Configuration_ViewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_view: ((inputs?: Configuration_ViewInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_ViewInputs, {
    locale?: "en" | "pt";
}, {}>;
