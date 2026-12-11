export { inbox_none as "inbox.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_NoneInputs = {};
/**
* | output |
* | --- |
* | "No notifications yet. Updates about your teams, entries and competitions show up here." |
*
* @param {Inbox_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_none: ((inputs?: Inbox_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
