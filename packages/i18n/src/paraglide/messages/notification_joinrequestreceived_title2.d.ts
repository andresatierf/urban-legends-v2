export { notification_joinrequestreceived_title2 as "notification.joinRequestReceived.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Joinrequestreceived_Title2Inputs = {};
/**
* | output |
* | --- |
* | "Join request" |
*
* @param {Notification_Joinrequestreceived_Title2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_joinrequestreceived_title2: ((inputs?: Notification_Joinrequestreceived_Title2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Joinrequestreceived_Title2Inputs, {
    locale?: "en" | "pt";
}, {}>;
