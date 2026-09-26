/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Notification_Memberremoved_Body1Inputs */

const en_notification_memberremoved_body1 = /** @type {(inputs: Notification_Memberremoved_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`You were removed from ${i?.team}.`)
};

const pt_notification_memberremoved_body1 = /** @type {(inputs: Notification_Memberremoved_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Removeram-te de ${i?.team}.`)
};

/**
* | output |
* | --- |
* | "You were removed from {team}." |
*
* @param {Notification_Memberremoved_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_memberremoved_body1 = /** @type {((inputs: Notification_Memberremoved_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Memberremoved_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_memberremoved_body1(inputs)
	return en_notification_memberremoved_body1(inputs)
});
export { notification_memberremoved_body1 as "notification.memberRemoved.body" }