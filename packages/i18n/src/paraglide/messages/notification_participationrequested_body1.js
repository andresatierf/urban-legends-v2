/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Notification_Participationrequested_Body1Inputs */

const en_notification_participationrequested_body1 = /** @type {(inputs: Notification_Participationrequested_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} added you to an entry.`)
};

const pt_notification_participationrequested_body1 = /** @type {(inputs: Notification_Participationrequested_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} adicionou-te a uma entrada.`)
};

/**
* | output |
* | --- |
* | "{team} added you to an entry." |
*
* @param {Notification_Participationrequested_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_participationrequested_body1 = /** @type {((inputs: Notification_Participationrequested_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Participationrequested_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_participationrequested_body1(inputs)
	return en_notification_participationrequested_body1(inputs)
});
export { notification_participationrequested_body1 as "notification.participationRequested.body" }