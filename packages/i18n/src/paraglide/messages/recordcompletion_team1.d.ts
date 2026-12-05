export { recordcompletion_team1 as "recordCompletion.team" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Team1Inputs = {};
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Recordcompletion_Team1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_team1: ((inputs?: Recordcompletion_Team1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Team1Inputs, {
    locale?: "en" | "pt";
}, {}>;
