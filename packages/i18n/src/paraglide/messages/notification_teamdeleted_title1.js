/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Notification_Teamdeleted_Title1Inputs */

const en_notification_teamdeleted_title1 = /** @type {(inputs: Notification_Teamdeleted_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team deleted`)
};

const pt_notification_teamdeleted_title1 = /** @type {(inputs: Notification_Teamdeleted_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipa eliminada`)
};

/**
* | output |
* | --- |
* | "Team deleted" |
*
* @param {Notification_Teamdeleted_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_teamdeleted_title1 = /** @type {((inputs?: Notification_Teamdeleted_Title1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Teamdeleted_Title1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_teamdeleted_title1(inputs)
	return en_notification_teamdeleted_title1(inputs)
});
export { notification_teamdeleted_title1 as "notification.teamDeleted.title" }