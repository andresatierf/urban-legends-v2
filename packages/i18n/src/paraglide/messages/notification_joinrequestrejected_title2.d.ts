export { notification_joinrequestrejected_title2 as "notification.joinRequestRejected.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Joinrequestrejected_Title2Inputs = {};
/**
* | output |
* | --- |
* | "Request declined" |
*
* @param {Notification_Joinrequestrejected_Title2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_joinrequestrejected_title2: ((inputs?: Notification_Joinrequestrejected_Title2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Joinrequestrejected_Title2Inputs, {
    locale?: "en" | "pt";
}, {}>;
