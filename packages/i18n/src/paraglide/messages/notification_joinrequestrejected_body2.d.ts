export { notification_joinrequestrejected_body2 as "notification.joinRequestRejected.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Joinrequestrejected_Body2Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{team} declined your request to join." |
*
* @param {Notification_Joinrequestrejected_Body2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_joinrequestrejected_body2: ((inputs: Notification_Joinrequestrejected_Body2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Joinrequestrejected_Body2Inputs, {
    locale?: "en" | "pt";
}, {}>;
