/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, points: NonNullable<unknown>, team: NonNullable<unknown> }} Notification_Entryapproved_Body1Inputs */

const en_notification_entryapproved_body1 = /** @type {(inputs: Notification_Entryapproved_Body1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`You earned ${i?.points} point for ${i?.team}.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`You earned ${i?.points} points for ${i?.team}.`);
	return /** @type {LocalizedString} */ ("notification.entryApproved.body");
};

const pt_notification_entryapproved_body1 = /** @type {(inputs: Notification_Entryapproved_Body1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Ganhaste ${i?.points} ponto para ${i?.team}.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Ganhaste ${i?.points} pontos para ${i?.team}.`);
	return /** @type {LocalizedString} */ ("notification.entryApproved.body");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "You earned {points} point for {team}." |
* | "other" | "You earned {points} points for {team}." |
*
* @param {Notification_Entryapproved_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_entryapproved_body1 = /** @type {((inputs: Notification_Entryapproved_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Entryapproved_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_entryapproved_body1(inputs)
	return en_notification_entryapproved_body1(inputs)
});
export { notification_entryapproved_body1 as "notification.entryApproved.body" }