export { notification_captaincytransferred_body1 as "notification.captaincyTransferred.body" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Notification_Captaincytransferred_Body1Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "You're now the captain of {team}." |
*
* @param {Notification_Captaincytransferred_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const notification_captaincytransferred_body1: ((inputs: Notification_Captaincytransferred_Body1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Notification_Captaincytransferred_Body1Inputs, {
    locale?: "en" | "pt";
}, {}>;
