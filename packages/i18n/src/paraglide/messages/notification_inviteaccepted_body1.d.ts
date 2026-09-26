export { notification_inviteaccepted_body1 as "notification.inviteAccepted.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Inviteaccepted_Body1Inputs = {
    user: NonNullable<unknown>;
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{user} accepted your invite to {team}." |
*
* @param {Notification_Inviteaccepted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_inviteaccepted_body1: ((inputs: Notification_Inviteaccepted_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Inviteaccepted_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
