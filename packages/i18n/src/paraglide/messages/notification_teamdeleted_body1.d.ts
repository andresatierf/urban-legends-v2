export { notification_teamdeleted_body1 as "notification.teamDeleted.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Teamdeleted_Body1Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{team} was deleted by the organizers." |
*
* @param {Notification_Teamdeleted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_teamdeleted_body1: ((inputs: Notification_Teamdeleted_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Teamdeleted_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
