export { notification_joinrequestreceived_body2 as "notification.joinRequestReceived.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Joinrequestreceived_Body2Inputs = {
    user: NonNullable<unknown>;
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{user} asked to join {team}." |
*
* @param {Notification_Joinrequestreceived_Body2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_joinrequestreceived_body2: ((inputs: Notification_Joinrequestreceived_Body2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Joinrequestreceived_Body2Inputs, {
    locale?: "en" | "pt";
}, {}>;
