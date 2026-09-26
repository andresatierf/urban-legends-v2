export { notification_memberleft_body1 as "notification.memberLeft.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Memberleft_Body1Inputs = {
    user: NonNullable<unknown>;
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{user} left {team}." |
*
* @param {Notification_Memberleft_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_memberleft_body1: ((inputs: Notification_Memberleft_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Memberleft_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
