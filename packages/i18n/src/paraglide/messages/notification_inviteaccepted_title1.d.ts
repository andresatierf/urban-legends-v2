export { notification_inviteaccepted_title1 as "notification.inviteAccepted.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Inviteaccepted_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Invite accepted" |
*
* @param {Notification_Inviteaccepted_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_inviteaccepted_title1: ((inputs?: Notification_Inviteaccepted_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Inviteaccepted_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
