export { shell_inboxunread1 as "shell.inboxUnread" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_Inboxunread1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Inbox, {count} unread" |
*
* @param {Shell_Inboxunread1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_inboxunread1: ((inputs: Shell_Inboxunread1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_Inboxunread1Inputs, {
    locale?: "en" | "pt";
}, {}>;
