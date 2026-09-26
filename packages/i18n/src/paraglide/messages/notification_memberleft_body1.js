/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ user: NonNullable<unknown>, team: NonNullable<unknown> }} Notification_Memberleft_Body1Inputs */

const en_notification_memberleft_body1 = /** @type {(inputs: Notification_Memberleft_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.user} left ${i?.team}.`)
};

const pt_notification_memberleft_body1 = /** @type {(inputs: Notification_Memberleft_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.user} saiu de ${i?.team}.`)
};

/**
* | output |
* | --- |
* | "{user} left {team}." |
*
* @param {Notification_Memberleft_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_memberleft_body1 = /** @type {((inputs: Notification_Memberleft_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Memberleft_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_memberleft_body1(inputs)
	return en_notification_memberleft_body1(inputs)
});
export { notification_memberleft_body1 as "notification.memberLeft.body" }