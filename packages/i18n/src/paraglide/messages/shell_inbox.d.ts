export { shell_inbox as "shell.inbox" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_InboxInputs = {};
/**
* | output |
* | --- |
* | "Inbox" |
*
* @param {Shell_InboxInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_inbox: ((inputs?: Shell_InboxInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_InboxInputs, {
    locale?: "en" | "pt";
}, {}>;
