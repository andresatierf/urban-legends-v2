export { notification_invitereceived_body1 as "notification.inviteReceived.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Invitereceived_Body1Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{team} invited you to join." |
*
* @param {Notification_Invitereceived_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_invitereceived_body1: ((inputs: Notification_Invitereceived_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Invitereceived_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
