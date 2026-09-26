export { notification_rolerevoked_body1 as "notification.roleRevoked.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Rolerevoked_Body1Inputs = {
    role: NonNullable<unknown>;
    place: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "You're no longer {role} in {place}." |
*
* @param {Notification_Rolerevoked_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_rolerevoked_body1: ((inputs: Notification_Rolerevoked_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Rolerevoked_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
