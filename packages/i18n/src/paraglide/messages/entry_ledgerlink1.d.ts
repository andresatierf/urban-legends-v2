export { entry_ledgerlink1 as "entry.ledgerLink" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Ledgerlink1Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "See it in {team}'s points history" |
*
* @param {Entry_Ledgerlink1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_ledgerlink1: ((inputs: Entry_Ledgerlink1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Ledgerlink1Inputs, {
    locale?: "en" | "pt";
}, {}>;
