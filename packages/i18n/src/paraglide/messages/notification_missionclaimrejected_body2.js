/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ mission: NonNullable<unknown>, reason: NonNullable<unknown> }} Notification_Missionclaimrejected_Body2Inputs */

const en_notification_missionclaimrejected_body2 = /** @type {(inputs: Notification_Missionclaimrejected_Body2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.mission}: ${i?.reason}`)
};

const pt_notification_missionclaimrejected_body2 = /** @type {(inputs: Notification_Missionclaimrejected_Body2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.mission}: ${i?.reason}`)
};

/**
* | output |
* | --- |
* | "{mission}: {reason}" |
*
* @param {Notification_Missionclaimrejected_Body2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_missionclaimrejected_body2 = /** @type {((inputs: Notification_Missionclaimrejected_Body2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Missionclaimrejected_Body2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_missionclaimrejected_body2(inputs)
	return en_notification_missionclaimrejected_body2(inputs)
});
export { notification_missionclaimrejected_body2 as "notification.missionClaimRejected.body" }