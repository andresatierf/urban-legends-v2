export { notification_memberjoined_body1 as "notification.memberJoined.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Memberjoined_Body1Inputs = {
    user: NonNullable<unknown>;
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{user} joined {team}." |
*
* @param {Notification_Memberjoined_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_memberjoined_body1: ((inputs: Notification_Memberjoined_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Memberjoined_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
