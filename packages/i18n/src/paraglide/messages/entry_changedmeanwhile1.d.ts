export { entry_changedmeanwhile1 as "entry.changedMeanwhile" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Changedmeanwhile1Inputs = {};
/**
* | output |
* | --- |
* | "This entry changed in the meantime. Check it and try again." |
*
* @param {Entry_Changedmeanwhile1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_changedmeanwhile1: ((inputs?: Entry_Changedmeanwhile1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Changedmeanwhile1Inputs, {
    locale?: "en" | "pt";
}, {}>;
