export { notification_joinrequestaccepted_body2 as "notification.joinRequestAccepted.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Joinrequestaccepted_Body2Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "You're now a member of {team}." |
*
* @param {Notification_Joinrequestaccepted_Body2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_joinrequestaccepted_body2: ((inputs: Notification_Joinrequestaccepted_Body2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Joinrequestaccepted_Body2Inputs, {
    locale?: "en" | "pt";
}, {}>;
