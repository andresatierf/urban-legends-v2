/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Notification_Joinrequestaccepted_Body2Inputs */

const en_notification_joinrequestaccepted_body2 = /** @type {(inputs: Notification_Joinrequestaccepted_Body2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`You're now a member of ${i?.team}.`)
};

const pt_notification_joinrequestaccepted_body2 = /** @type {(inputs: Notification_Joinrequestaccepted_Body2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Agora és membro de ${i?.team}.`)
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
const notification_joinrequestaccepted_body2 = /** @type {((inputs: Notification_Joinrequestaccepted_Body2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Joinrequestaccepted_Body2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_joinrequestaccepted_body2(inputs)
	return en_notification_joinrequestaccepted_body2(inputs)
});
export { notification_joinrequestaccepted_body2 as "notification.joinRequestAccepted.body" }