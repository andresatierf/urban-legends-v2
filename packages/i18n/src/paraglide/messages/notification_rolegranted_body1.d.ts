export { notification_rolegranted_body1 as "notification.roleGranted.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Rolegranted_Body1Inputs = {
    role: NonNullable<unknown>;
    place: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "You're now {role} in {place}." |
*
* @param {Notification_Rolegranted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_rolegranted_body1: ((inputs: Notification_Rolegranted_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Rolegranted_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
