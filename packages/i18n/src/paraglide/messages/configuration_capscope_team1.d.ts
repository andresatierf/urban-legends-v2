export { configuration_capscope_team1 as "configuration.capScope.team" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capscope_Team1Inputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Configuration_Capscope_Team1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capscope_team1: ((inputs?: Configuration_Capscope_Team1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capscope_Team1Inputs, {
    locale?: "en" | "pt";
}, {}>;
