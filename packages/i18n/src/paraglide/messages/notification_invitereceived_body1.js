/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Notification_Invitereceived_Body1Inputs */

const en_notification_invitereceived_body1 = /** @type {(inputs: Notification_Invitereceived_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} invited you to join.`)
};

const pt_notification_invitereceived_body1 = /** @type {(inputs: Notification_Invitereceived_Body1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team} convidou-te para entrar.`)
};

/**
* | output |
* | --- |
* | "{team} invited you to join." |
*
* @param {Notification_Invitereceived_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_invitereceived_body1 = /** @type {((inputs: Notification_Invitereceived_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Invitereceived_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_invitereceived_body1(inputs)
	return en_notification_invitereceived_body1(inputs)
});
export { notification_invitereceived_body1 as "notification.inviteReceived.body" }