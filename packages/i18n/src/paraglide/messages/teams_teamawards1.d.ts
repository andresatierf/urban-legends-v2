export { teams_teamawards1 as "teams.teamAwards" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Teamawards1Inputs = {};
/**
* | output |
* | --- |
* | "Team awards" |
*
* @param {Teams_Teamawards1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_teamawards1: ((inputs?: Teams_Teamawards1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Teamawards1Inputs, {
    locale?: "en" | "pt";
}, {}>;
