/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Notification_Captaincytransferred_Body1Inputs */

const en_notification_captaincytransferred_body1 = /** @type {(inputs: Notification_Captaincytransferred_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`You're now the captain of ${i?.team}.`)
};

const pt_notification_captaincytransferred_body1 = /** @type {(inputs: Notification_Captaincytransferred_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A capitania de ${i?.team} passou para ti.`)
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
const notification_captaincytransferred_body1 = /** @type {((inputs: Notification_Captaincytransferred_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Captaincytransferred_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_captaincytransferred_body1(inputs)
	return en_notification_captaincytransferred_body1(inputs)
});
export { notification_captaincytransferred_body1 as "notification.captaincyTransferred.body" }