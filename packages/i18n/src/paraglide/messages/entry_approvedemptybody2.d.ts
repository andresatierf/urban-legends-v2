export { entry_approvedemptybody2 as "entry.approvedEmptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Approvedemptybody2Inputs = {};
/**
* | output |
* | --- |
* | "Entries show up here once a Reviewer approves them." |
*
* @param {Entry_Approvedemptybody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_approvedemptybody2: ((inputs?: Entry_Approvedemptybody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Approvedemptybody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
