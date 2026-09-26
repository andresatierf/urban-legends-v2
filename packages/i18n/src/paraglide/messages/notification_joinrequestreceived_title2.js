/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Notification_Joinrequestreceived_Title2Inputs */

const en_notification_joinrequestreceived_title2 = /** @type {(inputs: Notification_Joinrequestreceived_Title2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Join request`)
};

const pt_notification_joinrequestreceived_title2 = /** @type {(inputs: Notification_Joinrequestreceived_Title2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedido para entrar`)
};

/**
* | output |
* | --- |
* | "Join request" |
*
* @param {Notification_Joinrequestreceived_Title2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_joinrequestreceived_title2 = /** @type {((inputs?: Notification_Joinrequestreceived_Title2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Joinrequestreceived_Title2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_joinrequestreceived_title2(inputs)
	return en_notification_joinrequestreceived_title2(inputs)
});
export { notification_joinrequestreceived_title2 as "notification.joinRequestReceived.title" }