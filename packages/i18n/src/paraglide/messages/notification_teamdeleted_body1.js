/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Notification_Teamdeleted_Body1Inputs */

const en_notification_teamdeleted_body1 = /** @type {(inputs: Notification_Teamdeleted_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} was deleted by the organizers.`)
};

const pt_notification_teamdeleted_body1 = /** @type {(inputs: Notification_Teamdeleted_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} foi eliminada pela organização.`)
};

/**
* | output |
* | --- |
* | "{team} was deleted by the organizers." |
*
* @param {Notification_Teamdeleted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_teamdeleted_body1 = /** @type {((inputs: Notification_Teamdeleted_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Teamdeleted_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_teamdeleted_body1(inputs)
	return en_notification_teamdeleted_body1(inputs)
});
export { notification_teamdeleted_body1 as "notification.teamDeleted.body" }