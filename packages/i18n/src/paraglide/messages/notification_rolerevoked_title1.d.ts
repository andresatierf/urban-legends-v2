export { notification_rolerevoked_title1 as "notification.roleRevoked.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Rolerevoked_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Role removed" |
*
* @param {Notification_Rolerevoked_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_rolerevoked_title1: ((inputs?: Notification_Rolerevoked_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Rolerevoked_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
