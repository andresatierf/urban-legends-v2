/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Notification_Adjustmentposted_Title1Inputs */

const en_notification_adjustmentposted_title1 = /** @type {(inputs: Notification_Adjustmentposted_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Points adjusted`)
};

const pt_notification_adjustmentposted_title1 = /** @type {(inputs: Notification_Adjustmentposted_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pontos ajustados`)
};

/**
* | output |
* | --- |
* | "Points adjusted" |
*
* @param {Notification_Adjustmentposted_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_adjustmentposted_title1 = /** @type {((inputs?: Notification_Adjustmentposted_Title1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Adjustmentposted_Title1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_adjustmentposted_title1(inputs)
	return en_notification_adjustmentposted_title1(inputs)
});
export { notification_adjustmentposted_title1 as "notification.adjustmentPosted.title" }