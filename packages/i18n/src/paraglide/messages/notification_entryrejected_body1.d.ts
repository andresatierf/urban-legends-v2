export { notification_entryrejected_body1 as "notification.entryRejected.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Entryrejected_Body1Inputs = {
    team: NonNullable<unknown>;
    reason: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{team}: {reason}" |
*
* @param {Notification_Entryrejected_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_entryrejected_body1: ((inputs: Notification_Entryrejected_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Entryrejected_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
