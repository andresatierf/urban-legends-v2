/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Notification_Competitionended_Title1Inputs */

const en_notification_competitionended_title1 = /** @type {(inputs: Notification_Competitionended_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Competition ended`)
};

const pt_notification_competitionended_title1 = /** @type {(inputs: Notification_Competitionended_Title1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Competição terminada`)
};

/**
* | output |
* | --- |
* | "Competition ended" |
*
* @param {Notification_Competitionended_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_competitionended_title1 = /** @type {((inputs?: Notification_Competitionended_Title1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Competitionended_Title1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_competitionended_title1(inputs)
	return en_notification_competitionended_title1(inputs)
});
export { notification_competitionended_title1 as "notification.competitionEnded.title" }