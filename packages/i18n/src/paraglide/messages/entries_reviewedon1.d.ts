export { entries_reviewedon1 as "entries.reviewedOn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Reviewedon1Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Reviewed on {date}" |
*
* @param {Entries_Reviewedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_reviewedon1: ((inputs: Entries_Reviewedon1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Reviewedon1Inputs, {
    locale?: "en" | "pt";
}, {}>;
