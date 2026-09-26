/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Notification_Joinrequestrejected_Body2Inputs */

const en_notification_joinrequestrejected_body2 = /** @type {(inputs: Notification_Joinrequestrejected_Body2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} declined your request to join.`)
};

const pt_notification_joinrequestrejected_body2 = /** @type {(inputs: Notification_Joinrequestrejected_Body2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} recusou o teu pedido para entrar.`)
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
const notification_joinrequestrejected_body2 = /** @type {((inputs: Notification_Joinrequestrejected_Body2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Joinrequestrejected_Body2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_joinrequestrejected_body2(inputs)
	return en_notification_joinrequestrejected_body2(inputs)
});
export { notification_joinrequestrejected_body2 as "notification.joinRequestRejected.body" }