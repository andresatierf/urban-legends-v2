/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Notification_Participationrequested_Title1Inputs */

const en_notification_participationrequested_title1 = /** @type {(inputs: Notification_Participationrequested_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirm your participation`)
};

const pt_notification_participationrequested_title1 = /** @type {(inputs: Notification_Participationrequested_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirma a tua participação`)
};

/**
* | output |
* | --- |
* | "Confirm your participation" |
*
* @param {Notification_Participationrequested_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_participationrequested_title1 = /** @type {((inputs?: Notification_Participationrequested_Title1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Participationrequested_Title1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_participationrequested_title1(inputs)
	return en_notification_participationrequested_title1(inputs)
});
export { notification_participationrequested_title1 as "notification.participationRequested.title" }