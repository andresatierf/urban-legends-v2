/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, points: NonNullable<unknown>, team: NonNullable<unknown>, reason: NonNullable<unknown> }} Notification_Adjustmentposted_Body1Inputs */

const en_notification_adjustmentposted_body1 = /** @type {(inputs: Notification_Adjustmentposted_Body1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.points} point for ${i?.team}: ${i?.reason}`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.points} points for ${i?.team}: ${i?.reason}`);
	return /** @type {LocalizedString} */ ("notification.adjustmentPosted.body");
};

const pt_notification_adjustmentposted_body1 = /** @type {(inputs: Notification_Adjustmentposted_Body1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.points} ponto para ${i?.team}: ${i?.reason}`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.points} pontos para ${i?.team}: ${i?.reason}`);
	return /** @type {LocalizedString} */ ("notification.adjustmentPosted.body");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{points} point for {team}: {reason}" |
* | "other" | "{points} points for {team}: {reason}" |
*
* @param {Notification_Adjustmentposted_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_adjustmentposted_body1 = /** @type {((inputs: Notification_Adjustmentposted_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Adjustmentposted_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_adjustmentposted_body1(inputs)
	return en_notification_adjustmentposted_body1(inputs)
});
export { notification_adjustmentposted_body1 as "notification.adjustmentPosted.body" }