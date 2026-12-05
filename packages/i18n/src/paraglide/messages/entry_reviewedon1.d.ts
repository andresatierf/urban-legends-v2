export { entry_reviewedon1 as "entry.reviewedOn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Reviewedon1Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Reviewed on {date}" |
*
* @param {Entry_Reviewedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_reviewedon1: ((inputs: Entry_Reviewedon1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Reviewedon1Inputs, {
    locale?: "en" | "pt";
}, {}>;
