export { entry_proofreason1 as "entry.proofReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Proofreason1Inputs = {};
/**
* | output |
* | --- |
* | "Photos that show your part." |
*
* @param {Entry_Proofreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_proofreason1: ((inputs?: Entry_Proofreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Proofreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
