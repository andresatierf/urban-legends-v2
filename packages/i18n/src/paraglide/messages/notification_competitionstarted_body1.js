/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ competition: NonNullable<unknown> }} Notification_Competitionstarted_Body1Inputs */

const en_notification_competitionstarted_body1 = /** @type {(inputs: Notification_Competitionstarted_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.competition} has started.`)
};

const pt_notification_competitionstarted_body1 = /** @type {(inputs: Notification_Competitionstarted_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.competition} começou.`)
};

/**
* | output |
* | --- |
* | "{competition} has started." |
*
* @param {Notification_Competitionstarted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_competitionstarted_body1 = /** @type {((inputs: Notification_Competitionstarted_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Competitionstarted_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_competitionstarted_body1(inputs)
	return en_notification_competitionstarted_body1(inputs)
});
export { notification_competitionstarted_body1 as "notification.competitionStarted.body" }