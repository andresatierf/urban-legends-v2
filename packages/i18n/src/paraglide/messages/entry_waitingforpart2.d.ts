export { entry_waitingforpart2 as "entry.waitingForPart" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Waitingforpart2Inputs = {};
/**
* | output |
* | --- |
* | "Waiting for their part" |
*
* @param {Entry_Waitingforpart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_waitingforpart2: ((inputs?: Entry_Waitingforpart2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Waitingforpart2Inputs, {
    locale?: "en" | "pt";
}, {}>;
