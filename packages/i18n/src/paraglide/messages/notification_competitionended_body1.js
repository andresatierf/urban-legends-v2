/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, points: NonNullable<unknown>, team: NonNullable<unknown>, rank: NonNullable<unknown>, competition: NonNullable<unknown> }} Notification_Competitionended_Body1Inputs */

const en_notification_competitionended_body1 = /** @type {(inputs: Notification_Competitionended_Body1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.team} finished #${i?.rank} in ${i?.competition} with ${i?.points} point.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.team} finished #${i?.rank} in ${i?.competition} with ${i?.points} points.`);
	return /** @type {LocalizedString} */ ("notification.competitionEnded.body");
};

const pt_notification_competitionended_body1 = /** @type {(inputs: Notification_Competitionended_Body1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.team} ficou em ${i?.rank}.º lugar em ${i?.competition} com ${i?.points} ponto.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.team} ficou em ${i?.rank}.º lugar em ${i?.competition} com ${i?.points} pontos.`);
	return /** @type {LocalizedString} */ ("notification.competitionEnded.body");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{team} finished #{rank} in {competition} with {points} point." |
* | "other" | "{team} finished #{rank} in {competition} with {points} points." |
*
* @param {Notification_Competitionended_Body1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const notification_competitionended_body1 = /** @type {((inputs: Notification_Competitionended_Body1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Competitionended_Body1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_notification_competitionended_body1(inputs)
	return en_notification_competitionended_body1(inputs)
});
export { notification_competitionended_body1 as "notification.competitionEnded.body" }