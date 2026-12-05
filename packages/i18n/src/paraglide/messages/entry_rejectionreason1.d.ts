export { entry_rejectionreason1 as "entry.rejectionReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Rejectionreason1Inputs = {
    reason: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Reason: {reason}" |
*
* @param {Entry_Rejectionreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_rejectionreason1: ((inputs: Entry_Rejectionreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Rejectionreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
