/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ role: NonNullable<unknown>, place: NonNullable<unknown> }} Notification_Rolegranted_Body1Inputs */

const en_notification_rolegranted_body1 = /** @type {(inputs: Notification_Rolegranted_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`You're now ${i?.role} in ${i?.place}.`)
};

const pt_notification_rolegranted_body1 = /** @type {(inputs: Notification_Rolegranted_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Agora és ${i?.role} em ${i?.place}.`)
};

/**
* | output |
* | --- |
* | "You're now {role} in {place}." |
*
* @param {Notification_Rolegranted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_rolegranted_body1 = /** @type {((inputs: Notification_Rolegranted_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Rolegranted_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_rolegranted_body1(inputs)
	return en_notification_rolegranted_body1(inputs)
});
export { notification_rolegranted_body1 as "notification.roleGranted.body" }