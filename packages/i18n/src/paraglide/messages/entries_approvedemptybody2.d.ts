export { entries_approvedemptybody2 as "entries.approvedEmptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Approvedemptybody2Inputs = {};
/**
* | output |
* | --- |
* | "Entries show up here once a Reviewer approves them." |
*
* @param {Entries_Approvedemptybody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_approvedemptybody2: ((inputs?: Entries_Approvedemptybody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Approvedemptybody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
