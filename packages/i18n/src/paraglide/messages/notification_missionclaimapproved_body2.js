/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, points: NonNullable<unknown>, team: NonNullable<unknown>, mission: NonNullable<unknown> }} Notification_Missionclaimapproved_Body2Inputs */

const en_notification_missionclaimapproved_body2 = /** @type {(inputs: Notification_Missionclaimapproved_Body2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.team} earned ${i?.points} point for ${i?.mission}.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.team} earned ${i?.points} points for ${i?.mission}.`);
	return /** @type {LocalizedString} */ ("notification.missionClaimApproved.body");
};

const pt_notification_missionclaimapproved_body2 = /** @type {(inputs: Notification_Missionclaimapproved_Body2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.team} ganhou ${i?.points} ponto com ${i?.mission}.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.team} ganhou ${i?.points} pontos com ${i?.mission}.`);
	return /** @type {LocalizedString} */ ("notification.missionClaimApproved.body");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{team} earned {points} point for {mission}." |
* | "other" | "{team} earned {points} points for {mission}." |
*
* @param {Notification_Missionclaimapproved_Body2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_missionclaimapproved_body2 = /** @type {((inputs: Notification_Missionclaimapproved_Body2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Missionclaimapproved_Body2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_missionclaimapproved_body2(inputs)
	return en_notification_missionclaimapproved_body2(inputs)
});
export { notification_missionclaimapproved_body2 as "notification.missionClaimApproved.body" }