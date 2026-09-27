export { inbox_unread as "inbox.unread" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_UnreadInputs = {};
/**
* | output |
* | --- |
* | "Unread" |
*
* @param {Inbox_UnreadInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_unread: ((inputs?: Inbox_UnreadInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_UnreadInputs, {
    locale?: "en" | "pt";
}, {}>;
