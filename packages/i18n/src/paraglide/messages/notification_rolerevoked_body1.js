/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ role: NonNullable<unknown>, place: NonNullable<unknown> }} Notification_Rolerevoked_Body1Inputs */

const en_notification_rolerevoked_body1 = /** @type {(inputs: Notification_Rolerevoked_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`You're no longer ${i?.role} in ${i?.place}.`)
};

const pt_notification_rolerevoked_body1 = /** @type {(inputs: Notification_Rolerevoked_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Já não és ${i?.role} em ${i?.place}.`)
};

/**
* | output |
* | --- |
* | "You're no longer {role} in {place}." |
*
* @param {Notification_Rolerevoked_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_rolerevoked_body1 = /** @type {((inputs: Notification_Rolerevoked_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Rolerevoked_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_rolerevoked_body1(inputs)
	return en_notification_rolerevoked_body1(inputs)
});
export { notification_rolerevoked_body1 as "notification.roleRevoked.body" }