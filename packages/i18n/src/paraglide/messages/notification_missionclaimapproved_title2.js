/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Notification_Missionclaimapproved_Title2Inputs */

const en_notification_missionclaimapproved_title2 = /** @type {(inputs: Notification_Missionclaimapproved_Title2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mission approved`)
};

const pt_notification_missionclaimapproved_title2 = /** @type {(inputs: Notification_Missionclaimapproved_Title2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missão aprovada`)
};

/**
* | output |
* | --- |
* | "Mission approved" |
*
* @param {Notification_Missionclaimapproved_Title2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_missionclaimapproved_title2 = /** @type {((inputs?: Notification_Missionclaimapproved_Title2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Missionclaimapproved_Title2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_missionclaimapproved_title2(inputs)
	return en_notification_missionclaimapproved_title2(inputs)
});
export { notification_missionclaimapproved_title2 as "notification.missionClaimApproved.title" }