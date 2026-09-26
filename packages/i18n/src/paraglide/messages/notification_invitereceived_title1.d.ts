export { notification_invitereceived_title1 as "notification.inviteReceived.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Invitereceived_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Team invite" |
*
* @param {Notification_Invitereceived_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_invitereceived_title1: ((inputs?: Notification_Invitereceived_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Invitereceived_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
