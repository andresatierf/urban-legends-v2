export { entries_nothingtofulfil2 as "entries.nothingToFulfil" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Nothingtofulfil2Inputs = {};
/**
* | output |
* | --- |
* | "There is nothing for you to fulfil on this entry." |
*
* @param {Entries_Nothingtofulfil2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_nothingtofulfil2: ((inputs?: Entries_Nothingtofulfil2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Nothingtofulfil2Inputs, {
    locale?: "en" | "pt";
}, {}>;
