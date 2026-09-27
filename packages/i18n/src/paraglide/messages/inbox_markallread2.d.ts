export { inbox_markallread2 as "inbox.markAllRead" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Markallread2Inputs = {};
/**
* | output |
* | --- |
* | "Mark all read" |
*
* @param {Inbox_Markallread2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_markallread2: ((inputs?: Inbox_Markallread2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Markallread2Inputs, {
    locale?: "en" | "pt";
}, {}>;
