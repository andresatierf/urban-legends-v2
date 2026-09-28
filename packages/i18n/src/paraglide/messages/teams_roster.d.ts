export { teams_roster as "teams.roster" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_RosterInputs = {};
/**
* | output |
* | --- |
* | "Roster" |
*
* @param {Teams_RosterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_roster: ((inputs?: Teams_RosterInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_RosterInputs, {
    locale?: "en" | "pt";
}, {}>;
