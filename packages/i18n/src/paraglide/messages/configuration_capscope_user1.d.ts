export { configuration_capscope_user1 as "configuration.capScope.user" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capscope_User1Inputs = {};
/**
* | output |
* | --- |
* | "Person" |
*
* @param {Configuration_Capscope_User1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capscope_user1: ((inputs?: Configuration_Capscope_User1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capscope_User1Inputs, {
    locale?: "en" | "pt";
}, {}>;
