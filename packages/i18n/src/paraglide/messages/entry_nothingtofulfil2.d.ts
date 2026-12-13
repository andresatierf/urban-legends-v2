export { entry_nothingtofulfil2 as "entry.nothingToFulfil" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Nothingtofulfil2Inputs = {};
/**
* | output |
* | --- |
* | "There is nothing for you to confirm on this entry." |
*
* @param {Entry_Nothingtofulfil2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_nothingtofulfil2: ((inputs?: Entry_Nothingtofulfil2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Nothingtofulfil2Inputs, {
    locale?: "en" | "pt";
}, {}>;
