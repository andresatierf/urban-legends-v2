/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Notification_Entryapproved_Title1Inputs */

const en_notification_entryapproved_title1 = /** @type {(inputs: Notification_Entryapproved_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry approved`)
};

const pt_notification_entryapproved_title1 = /** @type {(inputs: Notification_Entryapproved_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entrada aprovada`)
};

/**
* | output |
* | --- |
* | "Entry approved" |
*
* @param {Notification_Entryapproved_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_entryapproved_title1 = /** @type {((inputs?: Notification_Entryapproved_Title1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Entryapproved_Title1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_entryapproved_title1(inputs)
	return en_notification_entryapproved_title1(inputs)
});
export { notification_entryapproved_title1 as "notification.entryApproved.title" }