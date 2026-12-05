export { entries_roster as "entries.roster" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_RosterInputs = {};
/**
* | output |
* | --- |
* | "Roster" |
*
* @param {Entries_RosterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_roster: ((inputs?: Entries_RosterInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_RosterInputs, {
    locale?: "en" | "pt";
}, {}>;
