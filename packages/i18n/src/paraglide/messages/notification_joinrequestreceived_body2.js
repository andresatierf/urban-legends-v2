/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ user: NonNullable<unknown>, team: NonNullable<unknown> }} Notification_Joinrequestreceived_Body2Inputs */

const en_notification_joinrequestreceived_body2 = /** @type {(inputs: Notification_Joinrequestreceived_Body2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.user} asked to join ${i?.team}.`)
};

const pt_notification_joinrequestreceived_body2 = /** @type {(inputs: Notification_Joinrequestreceived_Body2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.user} pediu para entrar em ${i?.team}.`)
};

/**
* | output |
* | --- |
* | "{user} asked to join {team}." |
*
* @param {Notification_Joinrequestreceived_Body2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_joinrequestreceived_body2 = /** @type {((inputs: Notification_Joinrequestreceived_Body2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Joinrequestreceived_Body2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_joinrequestreceived_body2(inputs)
	return en_notification_joinrequestreceived_body2(inputs)
});
export { notification_joinrequestreceived_body2 as "notification.joinRequestReceived.body" }