/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ mission: NonNullable<unknown>, competition: NonNullable<unknown> }} Notification_Missionopened_Body1Inputs */

const en_notification_missionopened_body1 = /** @type {(inputs: Notification_Missionopened_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.mission} is open in ${i?.competition}.`)
};

const pt_notification_missionopened_body1 = /** @type {(inputs: Notification_Missionopened_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.mission} está aberta em ${i?.competition}.`)
};

/**
* | output |
* | --- |
* | "{mission} is open in {competition}." |
*
* @param {Notification_Missionopened_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_missionopened_body1 = /** @type {((inputs: Notification_Missionopened_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Missionopened_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_missionopened_body1(inputs)
	return en_notification_missionopened_body1(inputs)
});
export { notification_missionopened_body1 as "notification.missionOpened.body" }