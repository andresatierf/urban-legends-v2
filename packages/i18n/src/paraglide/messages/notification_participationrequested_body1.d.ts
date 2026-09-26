export { notification_participationrequested_body1 as "notification.participationRequested.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Participationrequested_Body1Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{team} added you to an entry." |
*
* @param {Notification_Participationrequested_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_participationrequested_body1: ((inputs: Notification_Participationrequested_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Participationrequested_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
