export { inbox_emptytitle1 as "inbox.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Emptytitle1Inputs = {};
/**
* | output |
* | --- |
* | "No notifications yet" |
*
* @param {Inbox_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_emptytitle1: ((inputs?: Inbox_Emptytitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Emptytitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
