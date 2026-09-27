export { pushpreferences_team1 as "pushPreferences.team" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushpreferences_Team1Inputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Pushpreferences_Team1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushpreferences_team1: ((inputs?: Pushpreferences_Team1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushpreferences_Team1Inputs, {
    locale?: "en" | "pt";
}, {}>;
