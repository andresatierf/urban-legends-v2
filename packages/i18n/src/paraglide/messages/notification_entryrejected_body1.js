/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown>, reason: NonNullable<unknown> }} Notification_Entryrejected_Body1Inputs */

const en_notification_entryrejected_body1 = /** @type {(inputs: Notification_Entryrejected_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team}: ${i?.reason}`)
};

const pt_notification_entryrejected_body1 = /** @type {(inputs: Notification_Entryrejected_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team}: ${i?.reason}`)
};

/**
* | output |
* | --- |
* | "{team}: {reason}" |
*
* @param {Notification_Entryrejected_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_entryrejected_body1 = /** @type {((inputs: Notification_Entryrejected_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Entryrejected_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_entryrejected_body1(inputs)
	return en_notification_entryrejected_body1(inputs)
});
export { notification_entryrejected_body1 as "notification.entryRejected.body" }