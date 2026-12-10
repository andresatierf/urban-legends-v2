export { shell_notifications as "shell.notifications" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Shell_NotificationsInputs = {};
/**
* | output |
* | --- |
* | "Notifications" |
*
* @param {Shell_NotificationsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const shell_notifications: ((inputs?: Shell_NotificationsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Shell_NotificationsInputs, {
    locale?: "en" | "pt";
}, {}>;
