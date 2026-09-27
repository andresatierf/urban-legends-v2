export { inbox_justnow1 as "inbox.justNow" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Justnow1Inputs = {};
/**
* | output |
* | --- |
* | "Just now" |
*
* @param {Inbox_Justnow1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_justnow1: ((inputs?: Inbox_Justnow1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Justnow1Inputs, {
    locale?: "en" | "pt";
}, {}>;
