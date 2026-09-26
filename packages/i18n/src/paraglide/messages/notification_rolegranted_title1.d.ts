export { notification_rolegranted_title1 as "notification.roleGranted.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Rolegranted_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Role granted" |
*
* @param {Notification_Rolegranted_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_rolegranted_title1: ((inputs?: Notification_Rolegranted_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Rolegranted_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
