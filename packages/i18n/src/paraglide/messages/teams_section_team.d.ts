export { teams_section_team as "teams.section.team" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Section_TeamInputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Teams_Section_TeamInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_section_team: ((inputs?: Teams_Section_TeamInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Section_TeamInputs, {
    locale?: "en" | "pt";
}, {}>;
