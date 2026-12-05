export { entries_rejectionreason1 as "entries.rejectionReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Rejectionreason1Inputs = {
    reason: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Rejected: {reason}" |
*
* @param {Entries_Rejectionreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_rejectionreason1: ((inputs: Entries_Rejectionreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Rejectionreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
