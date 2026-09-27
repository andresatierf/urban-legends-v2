export { inbox_showmore1 as "inbox.showMore" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Showmore1Inputs = {};
/**
* | output |
* | --- |
* | "Show more" |
*
* @param {Inbox_Showmore1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_showmore1: ((inputs?: Inbox_Showmore1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Showmore1Inputs, {
    locale?: "en" | "pt";
}, {}>;
