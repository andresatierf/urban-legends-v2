export { entries_changedmeanwhile1 as "entries.changedMeanwhile" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Changedmeanwhile1Inputs = {};
/**
* | output |
* | --- |
* | "This entry changed in the meantime. Check it and try again." |
*
* @param {Entries_Changedmeanwhile1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_changedmeanwhile1: ((inputs?: Entries_Changedmeanwhile1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Changedmeanwhile1Inputs, {
    locale?: "en" | "pt";
}, {}>;
