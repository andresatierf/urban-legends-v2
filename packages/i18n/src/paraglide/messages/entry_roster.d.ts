export { entry_roster as "entry.roster" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_RosterInputs = {};
/**
* | output |
* | --- |
* | "Roster" |
*
* @param {Entry_RosterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_roster: ((inputs?: Entry_RosterInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_RosterInputs, {
    locale?: "en" | "pt";
}, {}>;
