/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Notification_Missionclaimrejected_Title2Inputs */

const en_notification_missionclaimrejected_title2 = /** @type {(inputs: Notification_Missionclaimrejected_Title2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission claim rejected`)
};

const pt_notification_missionclaimrejected_title2 = /** @type {(inputs: Notification_Missionclaimrejected_Title2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão rejeitada`)
};

/**
* | output |
* | --- |
* | "Mission claim rejected" |
*
* @param {Notification_Missionclaimrejected_Title2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_missionclaimrejected_title2 = /** @type {((inputs?: Notification_Missionclaimrejected_Title2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Missionclaimrejected_Title2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_missionclaimrejected_title2(inputs)
	return en_notification_missionclaimrejected_title2(inputs)
});
export { notification_missionclaimrejected_title2 as "notification.missionClaimRejected.title" }